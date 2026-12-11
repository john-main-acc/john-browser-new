import crypto from 'node:crypto';

export function hashPassword(password: string): string {
  const normalized = password.normalize('NFC');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(normalized, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !/^[0-9a-f]+$/i.test(originalHex) || originalHex.length % 2 !== 0) {
    return false;
  }
  const normalized = password.normalize('NFC');
  const derived = crypto.scryptSync(normalized, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(5).toString('hex')}`;
}

export function validateUsername(raw: string): { ok: true; username: string } | { ok: false; error: string } {
  const trimmed = String(raw ?? '').trim().toLowerCase();
  const chars = [...trimmed];
  if (chars.length < 2 || chars.length > 24) {
    return { ok: false, error: 'username must be between 2 and 24 characters.' };
  }
  if (trimmed === 'visitor' || trimmed === 'system' || trimmed === 'admin') {
    return { ok: false, error: 'that username is reserved.' };
  }
  if (/[\x00-\x1f\x7f<>/"'`\\]/.test(trimmed)) {
    return { ok: false, error: 'username contains unsupported characters.' };
  }
  return { ok: true, username: trimmed };
}

export function validatePassword(raw: unknown): { ok: true; password: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'password is required.' };
  }
  if (/[\x00-\x1f\x7f]/.test(raw)) {
    return { ok: false, error: 'password contains unsupported control characters.' };
  }
  const chars = [...raw];
  if (chars.length < 1) {
    return { ok: false, error: 'password cannot be empty.' };
  }
  if (chars.length > 15) {
    return { ok: false, error: 'password must be at most 15 characters.' };
  }
  return { ok: true, password: raw };
}

export function escapeHtml(str: string): string {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return ch;
    }
  });
}

export function plainTextToSafeBodyHtml(text: string): string {
  const blocks = String(text ?? '')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  if (!blocks.length) return '';
  return blocks
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br />')}</p>`)
    .join('');
}

export function slugifyPageId(title: string): string {
  const base = String(title ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || `page-${Date.now().toString(36)}`;
}
