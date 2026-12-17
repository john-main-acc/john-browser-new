import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import {
  checkpointDb,
  createNotification,
  db,
  hasAdminUser,
  isAdminEnvConfigured,
  listConversationMessages,
  listReportsForAdmin,
  listUserBookmarks,
  listUserConversations,
  listUserNotifications,
  listVideoComments,
  listVideos,
  notifyAllAdmins,
  rowToPage,
  rowToRevision,
  rowToSuggestion,
  rowToUserPublic,
  seedInitialData,
} from './server/db.ts';
import {
  escapeHtml,
  generateSessionToken,
  hashPassword,
  hashToken,
  makeId,
  plainTextToSafeBodyHtml,
  slugifyPageId,
  validatePassword,
  validateUsername,
  verifyPassword,
} from './server/security.ts';
import {
  AskAiError,
  askGeminiAnything,
  type AskAiTurn,
  type LibrarySnippet,
} from './server/ai.ts';
import { BAN_REASON_OPTIONS, type BanReasonCode, type UserPublic } from './shared/types.ts';

seedInitialData();

const PORT = Number(process.env.PORT) || 3000;
const UPLOAD_DIR = path.resolve('uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_VIDEO_MIMES: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/x-m4v': '.mp4',
  'video/webm': '.webm',
  'video/ogg': '.ogv',
  'video/quicktime': '.mov',
};

const ALLOWED_VIDEO_EXTS: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  '.mov': 'video/quicktime',
};

function resolveUploadExtAndMime(file: Express.Multer.File): { ext: string; mime: string } | null {
  const mimeLower = String(file.mimetype || '').toLowerCase();
  if (ALLOWED_VIDEO_MIMES[mimeLower]) {
    return {
      ext: ALLOWED_VIDEO_MIMES[mimeLower],
      mime: mimeLower === 'video/x-m4v' ? 'video/mp4' : mimeLower,
    };
  }
  const origExt = path.extname(String(file.originalname || '')).toLowerCase();
  if (ALLOWED_VIDEO_EXTS[origExt]) {
    return {
      ext: origExt === '.m4v' ? '.mp4' : origExt,
      mime: ALLOWED_VIDEO_EXTS[origExt],
    };
  }
  return null;
}

const upload = multer({
  storage: multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, UPLOAD_DIR);
    },
    filename(_req, file, cb) {
      const resolved = resolveUploadExtAndMime(file);
      cb(null, `${makeId('vid')}${resolved ? resolved.ext : '.mp4'}`);
    },
  }),
  limits: {
    fileSize: 31 * 1024 * 1024, // Align safely with 32MB nginx proxy limit
  },
  fileFilter(_req, file, cb) {
    if (resolveUploadExtAndMime(file)) {
      cb(null, true);
    } else {
      cb(new Error('unsupported video format. use mp4, webm, ogg, or mov.'));
    }
  },
});

interface AuthedRequest extends Request {
  user?: UserPublic;
  sessionTokenHash?: string;
  authViaCookie?: boolean;
}

const SESSION_COOKIE_NAME = 'john_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const SESSION_TTL_SECONDS = Math.floor(SESSION_TTL_MS / 1000);
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const forwarded = typeof req.headers['x-forwarded-proto'] === 'string'
    ? req.headers['x-forwarded-proto'].split(',')[0].trim().toLowerCase()
    : '';
  return forwarded === 'https';
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const rawVal = part.slice(eq + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(rawVal);
    } catch {
      out[key] = rawVal;
    }
  }
  return out;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const encoded = encodeURIComponent(token);
  const attrs = isHttpsRequest(req)
    ? `Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly; SameSite=Lax`;
  res.append('Set-Cookie', `${SESSION_COOKIE_NAME}=${encoded}; ${attrs}`);
}

function clearSessionCookie(req: Request, res: Response): void {
  const attrs = isHttpsRequest(req)
    ? 'Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax';
  res.append('Set-Cookie', `${SESSION_COOKIE_NAME}=; ${attrs}`);
}

// Lightweight sliding-window rate limiter for spam prevention
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const list = (rateBuckets.get(key) ?? []).filter((t) => t > cutoff);
  if (list.length >= maxRequests) {
    rateBuckets.set(key, list);
    return false;
  }
  list.push(now);
  rateBuckets.set(key, list);
  return true;
}

function attachUser(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  let rawToken = header && header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  let fromCookie = false;

  if (!rawToken) {
    const cookies = parseCookies(req.headers.cookie);
    const cookieToken = cookies[SESSION_COOKIE_NAME];
    if (cookieToken) {
      rawToken = cookieToken.trim();
      fromCookie = true;
    }
  }

  if (!rawToken) {
    next();
    return;
  }

  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT u.*, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as (Record<string, unknown> & { expires_at: number }) | undefined;

  const now = Date.now();
  if (!row || Number(row.expires_at) < now) {
    if (row) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    }
    if (fromCookie) {
      clearSessionCookie(req, res);
    }
    next();
    return;
  }

  // Sliding renewal so active users stay signed in when rejoining
  if (Number(row.expires_at) - now < SESSION_TTL_MS / 2) {
    const nextExpiry = now + SESSION_TTL_MS;
    db.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?').run(nextExpiry, tokenHash);
    if (fromCookie) {
      setSessionCookie(req, res, rawToken);
    }
  }

  req.user = rowToUserPublic(row);
  req.sessionTokenHash = tokenHash;
  req.authViaCookie = fromCookie;
  next();
}

function verifyCookieMutationCsrf(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!MUTATING_METHODS.has(req.method.toUpperCase()) || !req.authViaCookie) {
    next();
    return;
  }

  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  const forwardedHost =
    typeof req.headers['x-forwarded-host'] === 'string'
      ? req.headers['x-forwarded-host'].split(',')[0].trim().toLowerCase()
      : '';
  const hostHeader = typeof req.headers.host === 'string' ? req.headers.host.trim().toLowerCase() : '';
  const expectedHost = forwardedHost || hostHeader;

  if (originHeader) {
    try {
      const originHost = new URL(originHeader).host.toLowerCase();
      if (!expectedHost || originHost !== expectedHost) {
        res.status(403).json({ error: 'invalid request origin.' });
        return;
      }
      next();
      return;
    } catch {
      res.status(403).json({ error: 'invalid request origin.' });
      return;
    }
  }

  const customHeader =
    typeof req.headers['x-requested-with'] === 'string' ? req.headers['x-requested-with'].trim() : '';
  if (customHeader) {
    next();
    return;
  }

  res.status(403).json({ error: 'cross-site request blocked.' });
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'sign in required.' });
    return;
  }
  next();
}

function requireActiveAccount(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'sign in required.' });
    return;
  }
  if (req.user.banned) {
    const detail =
      req.user.banReason === 'other' && req.user.banCustomReason
        ? `other (${req.user.banCustomReason})`
        : req.user.banReason || 'policy violation';
    res.status(403).json({ error: `this account is banned for: ${detail}` });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'sign in required.' });
    return;
  }
  // Authoritative role check on server DB record (never inferred from username)
  if (req.user.role !== 'admin' || req.user.banned) {
    res.status(403).json({ error: 'administrator access required.' });
    return;
  }
  next();
}

function createSessionForUser(userId: string): string {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, userId, expiresAt, now);
  return token;
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(attachUser);
app.use('/api', verifyCookieMutationCsrf);

// -------------------- AUTH ROUTES --------------------

app.post('/api/auth/register', (req: AuthedRequest, res: Response) => {
  const ipKey = `reg:${req.ip || 'local'}`;
  if (!checkRateLimit(ipKey, 12, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'too many registration attempts. wait a few minutes.' });
    return;
  }

  const uCheck = validateUsername(String(req.body?.username ?? ''));
  if (!uCheck.ok) {
    res.status(400).json({ error: uCheck.error });
    return;
  }
  const pCheck = validatePassword(req.body?.password);
  if (!pCheck.ok) {
    res.status(400).json({ error: pCheck.error });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM users WHERE username_lower = ?')
    .get(uCheck.username);
  if (existing) {
    res.status(409).json({ error: 'that username is already taken.' });
    return;
  }

  const userId = makeId('usr');
  const now = Date.now();
  const pwHash = hashPassword(pCheck.password);

  db.prepare(
    `INSERT INTO users (id, username, username_lower, password_hash, role, banned, created_at)
     VALUES (?, ?, ?, ?, 'user', 0, ?)`
  ).run(userId, uCheck.username, uCheck.username, pwHash, now);

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
  const user = rowToUserPublic(userRow);
  const token = createSessionForUser(userId);

  createNotification({
    userId,
    category: 'account',
    title: 'welcome to john browser',
    body: 'your account is ready. you can bookmark pages, suggest edits, message in johnno mail, and upload to johnnowatch.',
    targetPage: 'account',
    targetQuery: '',
  });

  setSessionCookie(req, res, token);
  checkpointDb();
  res.setHeader('Cache-Control', 'no-store');
  res.status(201).json({ token, user, bookmarks: [] });
});

app.post('/api/auth/login', (req: AuthedRequest, res: Response) => {
  const ipKey = `login:${req.ip || 'local'}`;
  if (!checkRateLimit(ipKey, 20, 5 * 60 * 1000)) {
    res.status(429).json({ error: 'too many login attempts. wait a few minutes.' });
    return;
  }

  const usernameLower = String(req.body?.username ?? '').trim().toLowerCase();
  const password = req.body?.password;

  if (!usernameLower || typeof password !== 'string') {
    res.status(400).json({ error: 'username and password are required.' });
    return;
  }

  const row = db
    .prepare('SELECT * FROM users WHERE username_lower = ?')
    .get(usernameLower) as Record<string, unknown> | undefined;

  if (!row || !verifyPassword(password, String(row.password_hash))) {
    res.status(401).json({ error: 'username or password is incorrect.' });
    return;
  }

  const user = rowToUserPublic(row);
  const token = createSessionForUser(user.id);
  const bookmarks = listUserBookmarks(user.id);
  setSessionCookie(req, res, token);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ token, user, bookmarks });
});

app.post('/api/auth/admin-setup', (req: AuthedRequest, res: Response) => {
  const ipKey = `admin-setup:${req.ip || 'local'}`;
  if (!checkRateLimit(ipKey, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'too many setup attempts. wait a few minutes.' });
    return;
  }

  if (isAdminEnvConfigured()) {
    res.status(403).json({ error: 'administrator password is already configured on the server.' });
    return;
  }

  const rawUsername = String(req.body?.username ?? '').trim() || 'john';
  const uCheck = validateUsername(rawUsername);
  if (!uCheck.ok) {
    res.status(400).json({ error: uCheck.error });
    return;
  }

  const pCheck = validatePassword(req.body?.password);
  if (!pCheck.ok) {
    res.status(400).json({ error: pCheck.error });
    return;
  }

  const adminId = uCheck.username === 'john' ? 'usr_main_john' : makeId('usr');
  const now = Date.now();
  const pwHash = hashPassword(pCheck.password);

  db.exec('BEGIN IMMEDIATE');
  try {
    if (hasAdminUser()) {
      db.exec('ROLLBACK');
      res.status(409).json({ error: 'an administrator account already exists.' });
      return;
    }
    const existingUsername = db
      .prepare('SELECT id FROM users WHERE username_lower = ?')
      .get(uCheck.username);
    if (existingUsername) {
      db.exec('ROLLBACK');
      res.status(409).json({ error: 'that username is already taken.' });
      return;
    }

    db.prepare(
      `INSERT INTO users (id, username, username_lower, password_hash, role, banned, created_at)
       VALUES (?, ?, ?, ?, 'admin', 0, ?)`
    ).run(adminId, uCheck.username, uCheck.username, pwHash, now);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: (err as Error).message || 'failed to complete administrator setup.' });
    return;
  }

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(adminId) as Record<string, unknown>;
  const user = rowToUserPublic(userRow);
  const token = createSessionForUser(adminId);

  createNotification({
    userId: adminId,
    category: 'account',
    title: 'administrator setup complete',
    body: 'your administrator account is active. you can review suggestions, manage revisions, and moderate reports.',
    targetPage: 'admin',
    targetQuery: '',
  });

  setSessionCookie(req, res, token);
  checkpointDb();
  res.setHeader('Cache-Control', 'no-store');
  res.status(201).json({ token, user, bookmarks: [], needsAdminSetup: false });
});

app.post('/api/auth/logout', (req: AuthedRequest, res: Response) => {
  if (req.sessionTokenHash) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.sessionTokenHash);
  }
  clearSessionCookie(req, res);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true });
});

app.get('/api/auth/me', (req: AuthedRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const needsAdminSetup = !hasAdminUser() && !isAdminEnvConfigured();
  if (!req.user) {
    res.json({ user: null, bookmarks: [], needsAdminSetup });
    return;
  }
  res.json({
    user: req.user,
    bookmarks: listUserBookmarks(req.user.id),
    needsAdminSetup,
  });
});

// -------------------- PUBLIC OFFICIAL PAGES --------------------

app.get('/api/pages', (_req: Request, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM pages WHERE is_official = 1 ORDER BY is_element ASC, updated_at DESC')
    .all() as Record<string, unknown>[];
  res.json({ pages: rows.map(rowToPage) });
});

app.get('/api/pages/:id', (req: Request, res: Response) => {
  const row = db
    .prepare('SELECT * FROM pages WHERE id = ? AND is_official = 1')
    .get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'page not found.' });
    return;
  }
  res.json({ page: rowToPage(row) });
});

// -------------------- BACKGROUND MUSIC SOURCE RESOLVER --------------------

const BG_MUSIC_TINYURL = 'https://tinyurl.com/2al8vo3q';
const BG_MUSIC_FALLBACK_HASH =
  'J5N08Untitledn401s0k08l00e0ft3xa7g0fj08r1O_c000U0000000000i0o3455T7v0uu0007f0000q8CB1610b380O01002vd030HU70U0000000000haIaE5c8c0X0a9400a1400a160X0a1b0X0aT0v0wu0000f0000q0wB18100O00d080w20h0y00000000000002000000E1c1400aT0v0yu0000f0000q0050Oa0d040wt1h0y0000000000151V000000E0cT0v0Au0000f0000q00B1920Oa0d230wu1h0y0000000000151N000000E0cTav0pu000af0000q000d040E0cb4RsjlNdn000id18Q4zgid000000PcPcO000i4x8i00000000000000p25xFAu94D9km6hVCCChWlezwbljyOOfg8Hpir3bZ0LENV6iyiYhO4Jzex4WvC6xg9UyRhBjFhBjFhBnqHApxJjBCGkpsBlhFjHhBAWQ9DjXCC3TETOBcDiziNOX7kID7pqFhVapxBezhcnkS4-9QEjeDVXazTDmiBhDhBhDhBnXqzlzizK8QoYxhhDhFhAWO_hX8iMgBiBakJoWtppQ-naRAkh2QVcOEOlRrmlkRtmwiHuo5cZ7OrmmChVL328BesVIIzQVOooKChQigYn1jfhZlE045_YqW00kw6Ee3giFi1R72hHG00hAdaom1l00ag3h6yw1w02Hg77hKE9kEBp3wYyw1Ao1E3wM0|https://file.garden/aqBYrMt0_KjIQBiK/Kwik%20Drums.wav|https://file.garden/aqBYrMt0_KjIQBiK/Drumbreak%201%20from%20penguinmod%20(4).wav';
let cachedMusicResolution: { sourceUrl: string; resolvedUrl: string; songHash: string; fetchedAt: number } | null = null;

app.get('/api/music/resolve', async (_req: Request, res: Response) => {
  const now = Date.now();
  if (cachedMusicResolution && now - cachedMusicResolution.fetchedAt < 60 * 60 * 1000) {
    res.json(cachedMusicResolution);
    return;
  }

  let resolvedUrl = `https://jukeebox.github.io/#${BG_MUSIC_FALLBACK_HASH}`;
  let songHash = BG_MUSIC_FALLBACK_HASH;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const resp = await fetch(BG_MUSIC_TINYURL, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
    });
    clearTimeout(timer);
    const loc = resp.headers.get('location');
    if (loc && loc.includes('#')) {
      const hashIdx = loc.indexOf('#');
      const extracted = loc.slice(hashIdx + 1).trim();
      if (extracted) {
        resolvedUrl = loc;
        songHash = extracted;
      }
    }
  } catch {
    // Fallback to verified JukeBox target if network lookup times out
  }

  cachedMusicResolution = {
    sourceUrl: BG_MUSIC_TINYURL,
    resolvedUrl,
    songHash,
    fetchedAt: now,
  };
  res.json(cachedMusicResolution);
});

// -------------------- ASK ANYTHING AI ENDPOINT --------------------

function findRelevantLibrarySnippets(question: string): LibrarySnippet[] {
  const stopWords = new Set([
    'what', 'is', 'are', 'was', 'were', 'who', 'why', 'how', 'when', 'where',
    'explain', 'define', 'tell', 'me', 'about', 'the', 'a', 'an', 'does', 'do',
    'can', 'you', 'for', 'of', 'in', 'to', 'and', 'or', 'please', 'with',
  ]);
  const cleaned = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopWords.has(w));

  if (cleaned.length === 0) return [];

  const rows = db
    .prepare('SELECT title, keywords_json, short, answer, is_element FROM pages WHERE is_official = 1')
    .all() as Array<{
    title: string;
    keywords_json: string;
    short: string;
    answer: string;
    is_element: number;
  }>;

  const qLower = question.toLowerCase().trim();
  return rows
    .map((r) => {
      const title = r.title.toLowerCase();
      const kws = String(r.keywords_json || '').toLowerCase();
      const short = r.short.toLowerCase();
      let score = 0;
      if (qLower.includes(title) && title.length > 2) score += 60;
      for (const w of cleaned) {
        if (title.includes(w)) score += 18;
        if (kws.includes(w)) score += 10;
        if (short.includes(w)) score += 4;
      }
      if (r.is_element && score < 20) score -= 5;
      return { r, score };
    })
    .filter((x) => x.score >= 18)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => ({
      title: x.r.title,
      short: x.r.short,
      answer: x.r.answer,
    }));
}

app.post('/api/ask', async (req: AuthedRequest, res: Response) => {
  const rateKey = `ask:${req.user?.id || req.ip || 'anon'}`;
  if (!checkRateLimit(rateKey, 30, 5 * 60 * 1000)) {
    res.status(429).json({ error: 'too many questions in a short time. wait a moment and try again.' });
    return;
  }

  const question = String(req.body?.question ?? '').trim().slice(0, 1500);
  if (!question) {
    res.status(400).json({ error: 'please enter a question first.' });
    return;
  }

  const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
  const history: AskAiTurn[] = rawHistory
    .slice(-4)
    .map((item: unknown) => {
      const rec = item as Record<string, unknown>;
      return {
        question: String(rec?.question ?? '').trim().slice(0, 800),
        answer: String(rec?.answer ?? '').trim().slice(0, 2000),
      };
    })
    .filter((h: AskAiTurn) => h.question.length > 0 && h.answer.length > 0);

  try {
    const librarySnippets = findRelevantLibrarySnippets(question);
    const result = await askGeminiAnything({
      question,
      librarySnippets,
      history,
    });
    res.json(result);
  } catch (err) {
    if (err instanceof AskAiError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error('Ask AI error:', err);
    res.status(500).json({ error: 'could not answer that question right now.' });
  }
});

// -------------------- COMMUNITY SUGGESTIONS --------------------

app.post('/api/suggestions', (req: AuthedRequest, res: Response) => {
  if (req.user?.banned) {
    res.status(403).json({ error: 'banned accounts cannot submit suggestions.' });
    return;
  }
  const limiterKey = `sug:${req.user?.id || req.ip || 'anon'}`;
  if (!checkRateLimit(limiterKey, 15, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'suggestion limit reached. try again shortly.' });
    return;
  }

  const type = req.body?.type === 'new_page' ? 'new_page' : 'edit';
  const targetPageId = String(req.body?.targetPageId ?? '').trim() || (type === 'new_page' ? 'new-page' : 'whole-website');
  const sectionName = String(req.body?.sectionName ?? '').trim().slice(0, 120) || 'overview';
  const originalContent = String(req.body?.originalContent ?? '').trim().slice(0, 6000);
  const proposedTitle = String(req.body?.proposedTitle ?? '').trim().slice(0, 140);
  const proposedCategory = String(req.body?.proposedCategory ?? 'general').trim().toLowerCase().slice(0, 60) || 'general';
  const proposedContent = String(req.body?.proposedContent ?? '').trim().slice(0, 12000);
  const explanation = String(req.body?.explanation ?? '').trim().slice(0, 2000);

  if (!proposedContent) {
    res.status(400).json({ error: 'proposed content cannot be empty.' });
    return;
  }
  if (!explanation) {
    res.status(400).json({ error: 'please include a short explanation for your suggestion.' });
    return;
  }
  if (type === 'new_page' && !proposedTitle) {
    res.status(400).json({ error: 'a title is required when proposing a new page.' });
    return;
  }

  let targetPageTitle = targetPageId === 'whole-website' ? 'whole website' : proposedTitle || 'new page';
  if (type === 'edit' && targetPageId !== 'whole-website') {
    const targetRow = db
      .prepare('SELECT id, title FROM pages WHERE id = ? AND is_official = 1')
      .get(targetPageId) as { id: string; title: string } | undefined;
    if (!targetRow) {
      res.status(404).json({ error: 'target page not found.' });
      return;
    }
    targetPageTitle = targetRow.title;
  }

  const contributorId = req.user ? req.user.id : 'visitor';
  const contributorUsername = req.user ? req.user.username : 'visitor';
  const suggestionId = makeId('sug');
  const now = Date.now();

  db.prepare(
    `INSERT INTO suggestions (
      id, type, contributor_id, contributor_username, target_page_id, target_page_title,
      section_name, original_content, proposed_title, proposed_category, proposed_content,
      explanation, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
  ).run(
    suggestionId,
    type,
    contributorId,
    contributorUsername,
    targetPageId,
    targetPageTitle,
    sectionName,
    originalContent,
    proposedTitle || targetPageTitle,
    proposedCategory,
    proposedContent,
    explanation,
    now
  );

  const label = type === 'new_page' ? `new page proposal: ${proposedTitle}` : `edit on ${targetPageTitle}`;
  notifyAllAdmins({
    title: 'new pending suggestion',
    body: `${contributorUsername} submitted a ${label}`,
    targetPage: 'admin',
    targetQuery: 'suggestions',
  });

  const created = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(suggestionId) as Record<string, unknown>;
  res.status(201).json({ suggestion: rowToSuggestion(created) });
});

app.get('/api/suggestions/mine', requireAuth, (req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM suggestions WHERE contributor_id = ? ORDER BY created_at DESC')
    .all(req.user!.id) as Record<string, unknown>[];
  res.json({ suggestions: rows.map(rowToSuggestion) });
});

// -------------------- ADMIN APPROVAL INBOX, REVISIONS & MODERATION --------------------

app.get('/api/admin/suggestions', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare(
      `SELECT * FROM suggestions
       ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC`
    )
    .all() as Record<string, unknown>[];
  res.json({ suggestions: rows.map(rowToSuggestion) });
});

app.post('/api/admin/suggestions/:id/accept', requireAdmin, (req: AuthedRequest, res: Response) => {
  const sugId = String(req.params.id);
  const sugRow = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(sugId) as Record<string, unknown> | undefined;
  if (!sugRow) {
    res.status(404).json({ error: 'suggestion not found.' });
    return;
  }
  const suggestion = rowToSuggestion(sugRow);
  if (suggestion.status !== 'pending') {
    res.status(400).json({ error: 'this suggestion has already been reviewed.' });
    return;
  }

  const finalTitle = String(req.body?.finalTitle ?? '').trim() || suggestion.proposedTitle;
  const finalContent = String(req.body?.finalContent ?? '').trim() || suggestion.proposedContent;
  const reviewNote = String(req.body?.reviewNote ?? '').trim().slice(0, 500) || null;
  const now = Date.now();

  let resultingPageId = suggestion.targetPageId;

  db.exec('BEGIN');
  try {
    if (suggestion.type === 'new_page') {
      let baseSlug = slugifyPageId(finalTitle);
      let candidate = baseSlug;
      let suffix = 2;
      while (db.prepare('SELECT id FROM pages WHERE id = ?').get(candidate)) {
        candidate = `${baseSlug}-${suffix++}`;
      }
      resultingPageId = candidate;
      const catList = suggestion.proposedCategory
        .split(',')
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);
      const categories = catList.length ? catList : ['general'];
      const cleanPlain = finalContent.replace(/\s+/g, ' ').trim();
      const shortText = cleanPlain.length > 180 ? `${cleanPlain.slice(0, 177)}...` : cleanPlain;
      const safeBody = plainTextToSafeBodyHtml(finalContent);
      const keywords = [...new Set([finalTitle.toLowerCase(), ...categories, ...finalTitle.toLowerCase().split(/\s+/)])];

      db.prepare(
        `INSERT INTO pages (
          id, title, category_json, keywords_json, short, formula, answer, body,
          learn_json, category_labels_json, is_element, is_official, updated_at
        ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 0, 1, ?)`
      ).run(
        resultingPageId,
        finalTitle.toLowerCase(),
        JSON.stringify(categories),
        JSON.stringify(keywords),
        shortText,
        shortText,
        safeBody,
        JSON.stringify(categories),
        JSON.stringify(categories),
        now
      );

      const newPageRow = db.prepare('SELECT * FROM pages WHERE id = ?').get(resultingPageId) as Record<string, unknown>;
      const newPage = rowToPage(newPageRow);

      db.prepare(
        `INSERT INTO revisions (
          id, page_id, page_title, suggestion_id, previous_snapshot_json, updated_snapshot_json,
          contributor_id, contributor_username, approved_by_id, approved_by_username, action_type, created_at
        ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, 'new_page', ?)`
      ).run(
        makeId('rev'),
        newPage.id,
        newPage.title,
        suggestion.id,
        JSON.stringify(newPage),
        suggestion.contributorId,
        suggestion.contributorUsername,
        req.user!.id,
        req.user!.username,
        now
      );
    } else if (suggestion.targetPageId === 'whole-website') {
      const existingUpdatePage = db
        .prepare("SELECT * FROM pages WHERE id = 'community-updates'")
        .get() as Record<string, unknown> | undefined;

      const prevSnap = existingUpdatePage ? rowToPage(existingUpdatePage) : null;
      const appendedHtml = `<div class="note"><b>${escapeHtml(suggestion.sectionName)}</b> (suggested by ${escapeHtml(suggestion.contributorUsername)})</div>${plainTextToSafeBodyHtml(finalContent)}`;
      const nextBody = prevSnap ? `${prevSnap.body}${appendedHtml}` : appendedHtml;
      const nextShort = finalContent.slice(0, 180);

      if (prevSnap) {
        db.prepare('UPDATE pages SET body = ?, updated_at = ? WHERE id = ?').run(nextBody, now, 'community-updates');
      } else {
        db.prepare(
          `INSERT INTO pages (
            id, title, category_json, keywords_json, short, formula, answer, body,
            learn_json, category_labels_json, is_element, is_official, updated_at
          ) VALUES ('community-updates', 'community updates', '["general"]', '["updates","community","website"]', ?, NULL, ?, ?, '["about"]', '["general"]', 0, 1, ?)`
        ).run(nextShort, nextShort, nextBody, now);
      }

      resultingPageId = 'community-updates';
      const updatedRow = db.prepare("SELECT * FROM pages WHERE id = 'community-updates'").get() as Record<string, unknown>;
      const updatedSnap = rowToPage(updatedRow);

      db.prepare(
        `INSERT INTO revisions (
          id, page_id, page_title, suggestion_id, previous_snapshot_json, updated_snapshot_json,
          contributor_id, contributor_username, approved_by_id, approved_by_username, action_type, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'edit', ?)`
      ).run(
        makeId('rev'),
        updatedSnap.id,
        updatedSnap.title,
        suggestion.id,
        prevSnap ? JSON.stringify(prevSnap) : null,
        JSON.stringify(updatedSnap),
        suggestion.contributorId,
        suggestion.contributorUsername,
        req.user!.id,
        req.user!.username,
        now
      );
    } else {
      const existingRow = db.prepare('SELECT * FROM pages WHERE id = ?').get(suggestion.targetPageId) as Record<string, unknown> | undefined;
      if (!existingRow) {
        throw new Error('target page no longer exists.');
      }
      const prevSnap = rowToPage(existingRow);
      const sectionLower = suggestion.sectionName.toLowerCase();

      let nextTitle = prevSnap.title;
      let nextShort = prevSnap.short;
      let nextFormula = prevSnap.formula ?? null;
      let nextAnswer = prevSnap.answer;
      let nextBody = prevSnap.body;

      if (sectionLower === 'title') {
        nextTitle = finalTitle.toLowerCase();
      } else if (sectionLower === 'formula') {
        nextFormula = finalContent;
      } else if (sectionLower === 'answer' || sectionLower === 'summary') {
        nextAnswer = finalContent;
        nextShort = finalContent.length > 180 ? `${finalContent.slice(0, 177)}...` : finalContent;
      } else if (sectionLower === 'full article' || sectionLower === 'replace body') {
        nextBody = plainTextToSafeBodyHtml(finalContent);
      } else {
        nextBody = `${prevSnap.body}<h2>${escapeHtml(suggestion.sectionName)}</h2>${plainTextToSafeBodyHtml(finalContent)}`;
      }

      db.prepare(
        `UPDATE pages SET title = ?, short = ?, formula = ?, answer = ?, body = ?, updated_at = ?
         WHERE id = ?`
      ).run(nextTitle, nextShort, nextFormula, nextAnswer, nextBody, now, prevSnap.id);

      const updatedRow = db.prepare('SELECT * FROM pages WHERE id = ?').get(prevSnap.id) as Record<string, unknown>;
      const updatedSnap = rowToPage(updatedRow);

      db.prepare(
        `INSERT INTO revisions (
          id, page_id, page_title, suggestion_id, previous_snapshot_json, updated_snapshot_json,
          contributor_id, contributor_username, approved_by_id, approved_by_username, action_type, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'edit', ?)`
      ).run(
        makeId('rev'),
        updatedSnap.id,
        updatedSnap.title,
        suggestion.id,
        JSON.stringify(prevSnap),
        JSON.stringify(updatedSnap),
        suggestion.contributorId,
        suggestion.contributorUsername,
        req.user!.id,
        req.user!.username,
        now
      );
    }

    db.prepare(
      `UPDATE suggestions
       SET status = 'accepted', reviewed_by = ?, reviewed_by_username = ?, review_note = ?, reviewed_at = ?
       WHERE id = ?`
    ).run(req.user!.id, req.user!.username, reviewNote, now, suggestion.id);

    if (suggestion.contributorId !== 'visitor') {
      createNotification({
        userId: suggestion.contributorId,
        category: 'suggestions',
        title: 'suggestion accepted',
        body: `your suggestion for "${finalTitle.toLowerCase()}" was accepted and published.`,
        targetPage: 'article',
        targetQuery: resultingPageId,
      });
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: (err as Error).message || 'failed to apply suggestion.' });
    return;
  }

  const updatedSug = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(suggestion.id) as Record<string, unknown>;
  const pageRow = db.prepare('SELECT * FROM pages WHERE id = ?').get(resultingPageId) as Record<string, unknown> | undefined;
  res.json({
    suggestion: rowToSuggestion(updatedSug),
    page: pageRow ? rowToPage(pageRow) : null,
  });
});

app.post('/api/admin/suggestions/:id/decline', requireAdmin, (req: AuthedRequest, res: Response) => {
  const sugId = String(req.params.id);
  const sugRow = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(sugId) as Record<string, unknown> | undefined;
  if (!sugRow) {
    res.status(404).json({ error: 'suggestion not found.' });
    return;
  }
  const suggestion = rowToSuggestion(sugRow);
  if (suggestion.status !== 'pending') {
    res.status(400).json({ error: 'this suggestion has already been reviewed.' });
    return;
  }

  const reviewNote = String(req.body?.reviewNote ?? '').trim().slice(0, 500) || null;
  const now = Date.now();

  db.prepare(
    `UPDATE suggestions
     SET status = 'declined', reviewed_by = ?, reviewed_by_username = ?, review_note = ?, reviewed_at = ?
     WHERE id = ?`
  ).run(req.user!.id, req.user!.username, reviewNote, now, suggestion.id);

  if (suggestion.contributorId !== 'visitor') {
    createNotification({
      userId: suggestion.contributorId,
      category: 'suggestions',
      title: 'suggestion declined',
      body: `your suggestion for "${suggestion.targetPageTitle.toLowerCase()}" was declined.${reviewNote ? ` note: ${reviewNote}` : ''}`,
      targetPage: 'account',
      targetQuery: '',
    });
  }

  const updatedSug = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(suggestion.id) as Record<string, unknown>;
  res.json({ suggestion: rowToSuggestion(updatedSug) });
});

app.get('/api/admin/revisions', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM revisions ORDER BY created_at DESC LIMIT 150')
    .all() as Record<string, unknown>[];
  res.json({ revisions: rows.map(rowToRevision) });
});

app.post('/api/admin/revisions/:id/restore', requireAdmin, (req: AuthedRequest, res: Response) => {
  const revId = String(req.params.id);
  const revRow = db.prepare('SELECT * FROM revisions WHERE id = ?').get(revId) as Record<string, unknown> | undefined;
  if (!revRow) {
    res.status(404).json({ error: 'revision not found.' });
    return;
  }
  const rev = rowToRevision(revRow);
  const mode = req.body?.mode === 'previous' ? 'previous' : 'updated';
  const targetSnapshot = mode === 'previous' ? rev.previousSnapshot : rev.updatedSnapshot;
  const now = Date.now();

  db.exec('BEGIN');
  try {
    const currentRow = db.prepare('SELECT * FROM pages WHERE id = ?').get(rev.pageId) as Record<string, unknown> | undefined;
    const currentSnap = currentRow ? rowToPage(currentRow) : null;

    if (!targetSnapshot) {
      // Restoring before a newly created page unpublishes it cleanly without deleting history
      db.prepare('UPDATE pages SET is_official = 0, updated_at = ? WHERE id = ?').run(now, rev.pageId);
      const archivedSnap = currentSnap ? { ...currentSnap, isOfficial: false, updatedAt: now } : rev.updatedSnapshot;

      db.prepare(
        `INSERT INTO revisions (
          id, page_id, page_title, suggestion_id, previous_snapshot_json, updated_snapshot_json,
          contributor_id, contributor_username, approved_by_id, approved_by_username, action_type, created_at
        ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, 'restore', ?)`
      ).run(
        makeId('rev'),
        rev.pageId,
        rev.pageTitle,
        currentSnap ? JSON.stringify(currentSnap) : null,
        JSON.stringify(archivedSnap),
        req.user!.id,
        req.user!.username,
        req.user!.id,
        req.user!.username,
        now
      );
    } else {
      db.prepare(
        `INSERT INTO pages (
          id, title, category_json, keywords_json, short, formula, answer, body,
          learn_json, category_labels_json, is_element, is_official, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          category_json = excluded.category_json,
          keywords_json = excluded.keywords_json,
          short = excluded.short,
          formula = excluded.formula,
          answer = excluded.answer,
          body = excluded.body,
          learn_json = excluded.learn_json,
          category_labels_json = excluded.category_labels_json,
          is_official = 1,
          updated_at = excluded.updated_at`
      ).run(
        targetSnapshot.id,
        targetSnapshot.title,
        JSON.stringify(targetSnapshot.category),
        JSON.stringify(targetSnapshot.keywords),
        targetSnapshot.short,
        targetSnapshot.formula ?? null,
        targetSnapshot.answer,
        targetSnapshot.body,
        JSON.stringify(targetSnapshot.learn),
        JSON.stringify(targetSnapshot.categoryLabels ?? targetSnapshot.category),
        targetSnapshot.isElement ? 1 : 0,
        now
      );

      const restoredRow = db.prepare('SELECT * FROM pages WHERE id = ?').get(targetSnapshot.id) as Record<string, unknown>;
      const restoredSnap = rowToPage(restoredRow);

      db.prepare(
        `INSERT INTO revisions (
          id, page_id, page_title, suggestion_id, previous_snapshot_json, updated_snapshot_json,
          contributor_id, contributor_username, approved_by_id, approved_by_username, action_type, created_at
        ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, 'restore', ?)`
      ).run(
        makeId('rev'),
        restoredSnap.id,
        restoredSnap.title,
        currentSnap ? JSON.stringify(currentSnap) : null,
        JSON.stringify(restoredSnap),
        req.user!.id,
        req.user!.username,
        req.user!.id,
        req.user!.username,
        now
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: (err as Error).message || 'restore failed.' });
    return;
  }

  res.json({ ok: true });
});

app.get('/api/admin/reports', requireAdmin, (_req: AuthedRequest, res: Response) => {
  res.json({ reports: listReportsForAdmin() });
});

app.get('/api/admin/users', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare('SELECT id, username, role, banned, ban_reason, ban_custom_reason, created_at FROM users ORDER BY created_at DESC')
    .all() as Record<string, unknown>[];
  res.json({ users: rows.map(rowToUserPublic) });
});

app.post('/api/admin/users/:id/ban', requireAdmin, (req: AuthedRequest, res: Response) => {
  const targetId = String(req.params.id);
  const targetRow = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId) as Record<string, unknown> | undefined;
  if (!targetRow) {
    res.status(404).json({ error: 'user not found.' });
    return;
  }
  const targetUser = rowToUserPublic(targetRow);
  if (targetUser.role === 'admin' || targetUser.id === req.user!.id) {
    res.status(400).json({ error: 'administrator accounts cannot be banned.' });
    return;
  }

  const reasonCode = String(req.body?.reasonCode ?? '').trim().toLowerCase() as BanReasonCode;
  if (!BAN_REASON_OPTIONS.includes(reasonCode)) {
    res.status(400).json({ error: 'invalid ban reason selected.' });
    return;
  }

  const customReason = String(req.body?.customReason ?? '').trim().slice(0, 300) || null;
  if (reasonCode === 'other' && !customReason) {
    res.status(400).json({ error: 'please type a custom reason when selecting other.' });
    return;
  }

  const reportId = req.body?.reportId ? String(req.body.reportId) : null;

  db.exec('BEGIN');
  try {
    db.prepare('UPDATE users SET banned = 1, ban_reason = ?, ban_custom_reason = ? WHERE id = ?').run(
      reasonCode,
      reasonCode === 'other' ? customReason : null,
      targetId
    );

    if (reportId) {
      db.prepare(
        `UPDATE reports
         SET status = 'resolved', ban_reason_code = ?, ban_custom_reason = ?, resolved_by = ?
         WHERE id = ?`
      ).run(reasonCode, reasonCode === 'other' ? customReason : null, req.user!.id, reportId);
    }

    db.prepare(
      `UPDATE reports
       SET status = 'resolved', ban_reason_code = ?, ban_custom_reason = ?, resolved_by = ?
       WHERE reported_user_id = ? AND status = 'open'`
    ).run(reasonCode, reasonCode === 'other' ? customReason : null, req.user!.id, targetId);

    const reasonLabel = reasonCode === 'other' ? `other: ${customReason}` : reasonCode;
    createNotification({
      userId: targetId,
      category: 'account',
      title: 'account banned',
      body: `your account was banned for: ${reasonLabel}`,
      targetPage: 'account',
      targetQuery: '',
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: (err as Error).message || 'ban failed.' });
    return;
  }

  res.json({ ok: true });
});

app.post('/api/admin/users/:id/unban', requireAdmin, (req: AuthedRequest, res: Response) => {
  const targetId = String(req.params.id);
  db.prepare('UPDATE users SET banned = 0, ban_reason = NULL, ban_custom_reason = NULL WHERE id = ?').run(targetId);
  createNotification({
    userId: targetId,
    category: 'account',
    title: 'account restored',
    body: 'your account ban was lifted by an administrator.',
    targetPage: 'account',
    targetQuery: '',
  });
  res.json({ ok: true });
});

app.post('/api/admin/reports/:id/dismiss', requireAdmin, (req: AuthedRequest, res: Response) => {
  const reportId = String(req.params.id);
  db.prepare("UPDATE reports SET status = 'dismissed', resolved_by = ? WHERE id = ?").run(req.user!.id, reportId);
  res.json({ ok: true });
});

// -------------------- NOTIFICATIONS --------------------

app.get('/api/notifications', requireAuth, (req: AuthedRequest, res: Response) => {
  const notifications = listUserNotifications(req.user!);
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ notifications, unreadCount });
});

app.post('/api/notifications/:id/read', requireAuth, (req: AuthedRequest, res: Response) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(
    String(req.params.id),
    req.user!.id
  );
  res.json({ ok: true });
});

app.post('/api/notifications/read-all', requireAuth, (req: AuthedRequest, res: Response) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.id);
  res.json({ ok: true });
});

// -------------------- BOOKMARKS --------------------

app.get('/api/bookmarks', requireAuth, (req: AuthedRequest, res: Response) => {
  res.json({ bookmarks: listUserBookmarks(req.user!.id) });
});

app.post('/api/bookmarks/toggle', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const page = String(req.body?.page ?? 'home').trim();
  const query = String(req.body?.query ?? '');
  const title = String(req.body?.title ?? page).trim() || page;

  const existing = db
    .prepare('SELECT id FROM bookmarks WHERE user_id = ? AND page = ? AND query = ?')
    .get(req.user!.id, page, query) as { id: string } | undefined;

  let bookmarked = false;
  if (existing) {
    db.prepare('DELETE FROM bookmarks WHERE id = ?').run(existing.id);
  } else {
    db.prepare(
      'INSERT INTO bookmarks (id, user_id, page, query, title, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(makeId('bmk'), req.user!.id, page, query, title, Date.now());
    bookmarked = true;
  }

  res.json({ bookmarked, bookmarks: listUserBookmarks(req.user!.id) });
});

// -------------------- JOHNNO MAIL --------------------

app.get('/api/mail/users', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const rawQ = String(req.query.q ?? '').trim().normalize('NFC').toLowerCase();
  const strippedAt = rawQ.replace(/^@+/, '');
  const localHandle = strippedAt.includes('@') ? strippedAt.split('@')[0].trim() : strippedAt;
  const compactQ = localHandle.replace(/[\s_.-]+/g, '');

  const allOtherRows = db
    .prepare(
      `SELECT id, username, username_lower FROM users
       WHERE id != ? AND banned = 0
       ORDER BY LOWER(username) ASC`
    )
    .all(req.user!.id) as { id: string; username: string; username_lower: string }[];

  const totalOtherUsers = allOtherRows.length;
  const myUsername = req.user!.username.normalize('NFC').toLowerCase();
  const selfMatch = Boolean(
    localHandle &&
      (myUsername === localHandle ||
        myUsername === rawQ ||
        myUsername.startsWith(localHandle) ||
        myUsername.includes(localHandle))
  );

  if (!rawQ) {
    res.json({
      users: allOtherRows.slice(0, 30).map((r) => ({ id: r.id, username: r.username })),
      totalOtherUsers,
      selfMatch: false,
    });
    return;
  }

  const ranked: { id: string; username: string; sortName: string; tier: number }[] = [];
  for (const row of allOtherRows) {
    const uname = String(row.username || '').normalize('NFC').toLowerCase();
    const uLower = String(row.username_lower || uname).normalize('NFC').toLowerCase();
    const uCompact = uLower.replace(/[\s_.-]+/g, '');

    let tier = -1;
    if (uLower === rawQ || uname === rawQ || (localHandle && (uLower === localHandle || uname === localHandle))) {
      tier = 0;
    } else if (
      uLower.startsWith(rawQ) ||
      uname.startsWith(rawQ) ||
      (localHandle && (uLower.startsWith(localHandle) || uname.startsWith(localHandle)))
    ) {
      tier = 1;
    } else if (
      uLower.includes(rawQ) ||
      uname.includes(rawQ) ||
      (localHandle && (uLower.includes(localHandle) || uname.includes(localHandle)))
    ) {
      tier = 2;
    } else if (compactQ.length >= 2 && uCompact.includes(compactQ)) {
      tier = 3;
    }

    if (tier >= 0) {
      ranked.push({ id: row.id, username: row.username, sortName: uLower, tier });
    }
  }

  ranked.sort((a, b) => a.tier - b.tier || a.sortName.localeCompare(b.sortName));

  res.json({
    users: ranked.slice(0, 30).map(({ id, username }) => ({ id, username })),
    totalOtherUsers,
    selfMatch,
  });
});

app.get('/api/mail/conversations', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ conversations: listUserConversations(req.user!.id) });
});

app.post('/api/mail/conversations', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const rawTarget = String(req.body?.targetUsername ?? '').trim().normalize('NFC').toLowerCase();
  if (!rawTarget) {
    res.status(400).json({ error: 'target username is required.' });
    return;
  }

  let target = db
    .prepare('SELECT id, username, banned FROM users WHERE LOWER(username_lower) = ? OR LOWER(username) = ?')
    .get(rawTarget, rawTarget) as { id: string; username: string; banned: number } | undefined;

  if (!target) {
    const cleaned = rawTarget.replace(/^@+/, '').split('@')[0].trim();
    if (cleaned && cleaned !== rawTarget) {
      target = db
        .prepare('SELECT id, username, banned FROM users WHERE LOWER(username_lower) = ? OR LOWER(username) = ?')
        .get(cleaned, cleaned) as { id: string; username: string; banned: number } | undefined;
    }
  }

  if (!target) {
    res.status(404).json({ error: 'user not found.' });
    return;
  }
  if (target.id === req.user!.id) {
    res.status(400).json({ error: 'you cannot start a conversation with yourself.' });
    return;
  }
  if (target.banned === 1) {
    res.status(403).json({ error: 'that user account is currently unavailable.' });
    return;
  }

  const [userA, userB] = req.user!.id < target.id ? [req.user!.id, target.id] : [target.id, req.user!.id];
  let conv = db
    .prepare('SELECT id FROM conversations WHERE user_a = ? AND user_b = ?')
    .get(userA, userB) as { id: string } | undefined;

  if (!conv) {
    const convId = makeId('conv');
    db.prepare('INSERT INTO conversations (id, user_a, user_b, created_at) VALUES (?, ?, ?, ?)').run(
      convId,
      userA,
      userB,
      Date.now()
    );
    checkpointDb();
    conv = { id: convId };
  }

  const summaries = listUserConversations(req.user!.id);
  const match = summaries.find((c) => c.id === conv!.id);
  res.json({ conversation: match });
});

app.get('/api/mail/conversations/:id/messages', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const convId = String(req.params.id);
  const conv = db
    .prepare('SELECT * FROM conversations WHERE id = ?')
    .get(convId) as { id: string; user_a: string; user_b: string } | undefined;

  if (!conv) {
    res.status(404).json({ error: 'conversation not found.' });
    return;
  }
  if (conv.user_a !== req.user!.id && conv.user_b !== req.user!.id) {
    res.status(403).json({ error: 'you do not have access to this conversation.' });
    return;
  }

  db.prepare(
    'UPDATE messages SET read_by_recipient = 1 WHERE conversation_id = ? AND recipient_id = ? AND read_by_recipient = 0'
  ).run(convId, req.user!.id);

  const messages = listConversationMessages(convId);
  res.json({ messages });
});

app.post('/api/mail/conversations/:id/messages', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  if (!checkRateLimit(`mail:${req.user!.id}`, 25, 60 * 1000)) {
    res.status(429).json({ error: 'sending too fast. pause for a moment.' });
    return;
  }

  const convId = String(req.params.id);
  const conv = db
    .prepare('SELECT * FROM conversations WHERE id = ?')
    .get(convId) as { id: string; user_a: string; user_b: string } | undefined;

  if (!conv) {
    res.status(404).json({ error: 'conversation not found.' });
    return;
  }
  if (conv.user_a !== req.user!.id && conv.user_b !== req.user!.id) {
    res.status(403).json({ error: 'you do not have access to this conversation.' });
    return;
  }

  const recipientId = conv.user_a === req.user!.id ? conv.user_b : conv.user_a;
  const blocked = db
    .prepare(
      `SELECT 1 FROM user_blocks
       WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)`
    )
    .get(req.user!.id, recipientId, recipientId, req.user!.id);

  if (blocked) {
    res.status(403).json({ error: 'messaging is disabled because a user is blocked.' });
    return;
  }

  const recipientRow = db.prepare('SELECT banned FROM users WHERE id = ?').get(recipientId) as { banned: number } | undefined;
  if (!recipientRow || recipientRow.banned === 1) {
    res.status(403).json({ error: 'recipient account is unavailable.' });
    return;
  }

  const body = String(req.body?.body ?? '').trim().slice(0, 4000);
  if (!body) {
    res.status(400).json({ error: 'message cannot be empty.' });
    return;
  }

  const msgId = makeId('msg');
  const now = Date.now();
  db.prepare(
    `INSERT INTO messages (id, conversation_id, sender_id, recipient_id, body, read_by_recipient, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  ).run(msgId, convId, req.user!.id, recipientId, body, now);

  const preview = body.length > 80 ? `${body.slice(0, 77)}...` : body;
  createNotification({
    userId: recipientId,
    category: 'messages',
    title: `new mail from ${req.user!.username}`,
    body: preview,
    targetPage: 'johnno-mail',
    targetQuery: convId,
  });

  const messages = listConversationMessages(convId);
  res.status(201).json({ messages });
});

app.post('/api/mail/block', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const targetUserId = String(req.body?.userId ?? '').trim();
  if (!targetUserId || targetUserId === req.user!.id) {
    res.status(400).json({ error: 'invalid user to block.' });
    return;
  }
  db.prepare('INSERT OR IGNORE INTO user_blocks (blocker_id, blocked_id, created_at) VALUES (?, ?, ?)').run(
    req.user!.id,
    targetUserId,
    Date.now()
  );
  res.json({ ok: true });
});

app.delete('/api/mail/block/:userId', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?').run(
    req.user!.id,
    String(req.params.userId)
  );
  res.json({ ok: true });
});

app.post('/api/mail/report', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const targetType = req.body?.targetType === 'message' ? 'message' : 'account';
  const reportedUserId = String(req.body?.reportedUserId ?? '').trim();
  const messageId = req.body?.messageId ? String(req.body.messageId) : null;
  const reason = String(req.body?.reason ?? '').trim().slice(0, 1000);

  if (!reportedUserId || !reason) {
    res.status(400).json({ error: 'reported user and reason are required.' });
    return;
  }
  if (reportedUserId === req.user!.id) {
    res.status(400).json({ error: 'you cannot report yourself.' });
    return;
  }

  const reportedUser = db
    .prepare('SELECT id, username FROM users WHERE id = ?')
    .get(reportedUserId) as { id: string; username: string } | undefined;
  if (!reportedUser) {
    res.status(404).json({ error: 'reported user not found.' });
    return;
  }

  let snippet = `account: ${reportedUser.username}`;
  if (targetType === 'message' && messageId) {
    const msg = db
      .prepare('SELECT body, sender_id, recipient_id FROM messages WHERE id = ?')
      .get(messageId) as { body: string; sender_id: string; recipient_id: string } | undefined;
    if (!msg || (msg.sender_id !== req.user!.id && msg.recipient_id !== req.user!.id)) {
      res.status(403).json({ error: 'cannot report a message outside your conversation.' });
      return;
    }
    snippet = msg.body.slice(0, 280);
  }

  const reportId = makeId('rep');
  db.prepare(
    `INSERT INTO reports (
      id, reporter_id, reported_user_id, target_type, message_id, video_id, snippet, reason, status, created_at
    ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, 'open', ?)`
  ).run(reportId, req.user!.id, reportedUserId, targetType, messageId, snippet, reason, Date.now());

  notifyAllAdmins({
    title: 'new user report',
    body: `${req.user!.username} reported ${reportedUser.username}: ${reason.slice(0, 90)}`,
    targetPage: 'admin',
    targetQuery: 'reports',
  });

  res.status(201).json({ ok: true });
});

// -------------------- JOHNNOWATCH VIDEOS --------------------

const EXT_TO_VIDEO_MIME: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  '.mov': 'video/quicktime',
};

app.get('/api/videos', (req: AuthedRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ videos: listVideos(req.user?.id) });
});

app.get('/api/videos/file/:filename', (req: Request, res: Response) => {
  const safeName = path.basename(String(req.params.filename));
  const resolved = path.resolve(UPLOAD_DIR, safeName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'video file not found.' });
    return;
  }
  const ext = path.extname(safeName).toLowerCase();
  const mime = EXT_TO_VIDEO_MIME[ext];
  if (mime) {
    res.type(mime);
  }
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(resolved, (err) => {
    if (err && !res.headersSent) {
      res.status(404).end();
    }
  });
});

app.post('/api/videos', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  upload.single('video')(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: (err as Error).message || 'upload failed.' });
      return;
    }
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'please choose a video file to upload.' });
      return;
    }
    const title = String(req.body?.title ?? '').trim().slice(0, 140);
    const description = String(req.body?.description ?? '').trim().slice(0, 2000);

    if (!title) {
      fs.unlink(file.path, () => {});
      res.status(400).json({ error: 'video title is required.' });
      return;
    }

    const vidId = makeId('vid');
    const resolvedFormat = resolveUploadExtAndMime(file);
    // Channel name is always bound automatically to the signed-in account username
    db.prepare(
      `INSERT INTO videos (id, author_id, channel_name, title, description, file_name, mime_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      vidId,
      req.user!.id,
      req.user!.username,
      title.toLowerCase(),
      description,
      file.filename,
      resolvedFormat?.mime || file.mimetype || 'video/mp4',
      Date.now()
    );

    const subs = db
      .prepare('SELECT subscriber_id FROM channel_subscriptions WHERE channel_user_id = ?')
      .all(req.user!.id) as { subscriber_id: string }[];
    for (const sub of subs) {
      createNotification({
        userId: sub.subscriber_id,
        category: 'account',
        title: `new upload from ${req.user!.username}`,
        body: `${req.user!.username} uploaded "${title.toLowerCase()}" on johnnowatch.`,
        targetPage: 'johnnowatch',
        targetQuery: '',
      });
    }

    checkpointDb();
    res.setHeader('Cache-Control', 'no-store');
    res.status(201).json({ videos: listVideos(req.user!.id) });
  });
});

app.post('/api/videos/:id/like', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const vidId = String(req.params.id);
  const videoExists = db.prepare('SELECT 1 FROM videos WHERE id = ?').get(vidId);
  if (!videoExists) {
    res.status(404).json({ error: 'video not found.' });
    return;
  }
  const existing = db
    .prepare('SELECT 1 FROM video_likes WHERE video_id = ? AND user_id = ?')
    .get(vidId, req.user!.id);

  if (existing) {
    db.prepare('DELETE FROM video_likes WHERE video_id = ? AND user_id = ?').run(vidId, req.user!.id);
  } else {
    db.prepare('INSERT OR IGNORE INTO video_likes (video_id, user_id) VALUES (?, ?)').run(vidId, req.user!.id);
  }
  checkpointDb();
  res.json({ videos: listVideos(req.user!.id) });
});

app.get('/api/videos/:id/comments', (req: Request, res: Response) => {
  const vidId = String(req.params.id);
  const videoExists = db.prepare('SELECT 1 FROM videos WHERE id = ?').get(vidId);
  if (!videoExists) {
    res.status(404).json({ error: 'video not found.' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ comments: listVideoComments(vidId) });
});

app.post('/api/videos/:id/comments', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const rateKey = `vidcomment:${req.user!.id}`;
  if (!checkRateLimit(rateKey, 20, 5 * 60 * 1000)) {
    res.status(429).json({ error: 'you are commenting too quickly. wait a moment.' });
    return;
  }

  const vidId = String(req.params.id);
  const body = String(req.body?.body ?? '').trim().slice(0, 1000);
  if (!body) {
    res.status(400).json({ error: 'comment text is required.' });
    return;
  }

  const video = db
    .prepare('SELECT id, author_id, title FROM videos WHERE id = ?')
    .get(vidId) as { id: string; author_id: string; title: string } | undefined;
  if (!video) {
    res.status(404).json({ error: 'video not found.' });
    return;
  }

  db.prepare(
    `INSERT INTO video_comments (id, video_id, author_id, author_username, body, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(makeId('vcm'), vidId, req.user!.id, req.user!.username, body, Date.now());

  if (video.author_id !== req.user!.id) {
    createNotification({
      userId: video.author_id,
      category: 'account',
      title: 'new comment on your video',
      body: `${req.user!.username} commented on "${video.title}": ${body.slice(0, 80)}`,
      targetPage: 'johnnowatch',
      targetQuery: '',
    });
  }

  checkpointDb();
  res.status(201).json({
    comments: listVideoComments(vidId),
    videos: listVideos(req.user!.id),
  });
});

app.delete('/api/videos/:videoId/comments/:commentId', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const videoId = String(req.params.videoId);
  const commentId = String(req.params.commentId);
  const row = db
    .prepare('SELECT id, author_id FROM video_comments WHERE id = ? AND video_id = ?')
    .get(commentId, videoId) as { id: string; author_id: string } | undefined;

  if (!row) {
    res.status(404).json({ error: 'comment not found.' });
    return;
  }
  if (row.author_id !== req.user!.id && req.user!.role !== 'admin') {
    res.status(403).json({ error: 'you can only remove your own comments.' });
    return;
  }

  db.prepare('DELETE FROM video_comments WHERE id = ?').run(commentId);
  res.json({
    comments: listVideoComments(videoId),
    videos: listVideos(req.user!.id),
  });
});

app.post('/api/channels/:authorId/subscribe', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const authorId = String(req.params.authorId);
  if (authorId === req.user!.id) {
    res.status(400).json({ error: 'you cannot subscribe to your own channel.' });
    return;
  }

  const channelUser = db
    .prepare('SELECT id, username FROM users WHERE id = ?')
    .get(authorId) as { id: string; username: string } | undefined;
  if (!channelUser) {
    res.status(404).json({ error: 'channel not found.' });
    return;
  }

  const existing = db
    .prepare('SELECT 1 FROM channel_subscriptions WHERE channel_user_id = ? AND subscriber_id = ?')
    .get(authorId, req.user!.id);

  let subscribed = false;
  if (existing) {
    db.prepare('DELETE FROM channel_subscriptions WHERE channel_user_id = ? AND subscriber_id = ?').run(
      authorId,
      req.user!.id
    );
    subscribed = false;
  } else {
    db.prepare(
      'INSERT OR IGNORE INTO channel_subscriptions (channel_user_id, subscriber_id, created_at) VALUES (?, ?, ?)'
    ).run(authorId, req.user!.id, Date.now());
    subscribed = true;

    createNotification({
      userId: authorId,
      category: 'account',
      title: 'new channel subscriber',
      body: `${req.user!.username} subscribed to your johnnowatch channel.`,
      targetPage: 'johnnowatch',
      targetQuery: '',
    });
  }

  res.json({
    subscribed,
    videos: listVideos(req.user!.id),
  });
});

app.delete('/api/videos/:id', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const vidId = String(req.params.id);
  const row = db
    .prepare('SELECT id, author_id, file_name FROM videos WHERE id = ?')
    .get(vidId) as { id: string; author_id: string; file_name: string } | undefined;

  if (!row) {
    res.status(404).json({ error: 'video not found.' });
    return;
  }
  if (row.author_id !== req.user!.id && req.user!.role !== 'admin') {
    res.status(403).json({ error: 'you can only remove your own videos.' });
    return;
  }

  db.prepare('DELETE FROM videos WHERE id = ?').run(vidId);
  const resolved = path.resolve(UPLOAD_DIR, path.basename(row.file_name));
  if (resolved.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolved)) {
    fs.unlink(resolved, () => {});
  }
  checkpointDb();
  res.json({ videos: listVideos(req.user!.id) });
});

app.post('/api/videos/:id/report', requireActiveAccount, (req: AuthedRequest, res: Response) => {
  const vidId = String(req.params.id);
  const reason = String(req.body?.reason ?? '').trim().slice(0, 1000);
  if (!reason) {
    res.status(400).json({ error: 'please include a reason for reporting.' });
    return;
  }
  const video = db
    .prepare('SELECT id, author_id, channel_name, title FROM videos WHERE id = ?')
    .get(vidId) as { id: string; author_id: string; channel_name: string; title: string } | undefined;

  if (!video) {
    res.status(404).json({ error: 'video not found.' });
    return;
  }

  db.prepare(
    `INSERT INTO reports (
      id, reporter_id, reported_user_id, target_type, message_id, video_id, snippet, reason, status, created_at
    ) VALUES (?, ?, ?, 'video', NULL, ?, ?, ?, 'open', ?)`
  ).run(
    makeId('rep'),
    req.user!.id,
    video.author_id,
    video.id,
    `video "${video.title}" by ${video.channel_name}`,
    reason,
    Date.now()
  );

  notifyAllAdmins({
    title: 'video reported',
    body: `${req.user!.username} reported video "${video.title}" by ${video.channel_name}`,
    targetPage: 'admin',
    targetQuery: 'reports',
  });

  res.status(201).json({ ok: true });
});

app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('API error:', err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'internal server error.' });
  }
});

// -------------------- VITE / STATIC HOSTING --------------------

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve('dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`john browser server listening on http://0.0.0.0:${PORT}`);
  });

  const gracefulShutdown = () => {
    checkpointDb();
    try {
      db.close();
    } catch {
      // ignore close errors
    }
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  };

  process.once('SIGINT', gracefulShutdown);
  process.once('SIGTERM', gracefulShutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
