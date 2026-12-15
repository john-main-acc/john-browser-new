import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { baseArticles, buildElementArticle, periodicElements } from '../shared/knowledge.ts';
import type {
  BanReasonCode,
  BookmarkItem,
  ConversationSummary,
  MailMessage,
  NotificationCategory,
  NotificationRecord,
  PageRecord,
  ReportRecord,
  RevisionRecord,
  SuggestionRecord,
  UserPublic,
  UserRole,
  VideoComment,
  VideoItem,
} from '../shared/types.ts';
import { hashPassword, makeId } from './security.ts';

const DATA_DIR = path.resolve('data');
const DB_PATH = path.join(DATA_DIR, 'john_browser.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    username_lower TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    banned INTEGER NOT NULL DEFAULT 0,
    ban_reason TEXT,
    ban_custom_reason TEXT,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pages (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category_json TEXT NOT NULL,
    keywords_json TEXT NOT NULL,
    short TEXT NOT NULL,
    formula TEXT,
    answer TEXT NOT NULL,
    body TEXT NOT NULL,
    learn_json TEXT NOT NULL,
    category_labels_json TEXT NOT NULL,
    is_element INTEGER NOT NULL DEFAULT 0,
    is_official INTEGER NOT NULL DEFAULT 1,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS suggestions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    contributor_id TEXT NOT NULL,
    contributor_username TEXT NOT NULL,
    target_page_id TEXT NOT NULL,
    target_page_title TEXT NOT NULL,
    section_name TEXT NOT NULL,
    original_content TEXT NOT NULL,
    proposed_title TEXT NOT NULL,
    proposed_category TEXT NOT NULL,
    proposed_content TEXT NOT NULL,
    explanation TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    reviewed_by TEXT,
    reviewed_by_username TEXT,
    review_note TEXT,
    reviewed_at INTEGER,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS revisions (
    id TEXT PRIMARY KEY,
    page_id TEXT NOT NULL,
    page_title TEXT NOT NULL,
    suggestion_id TEXT,
    previous_snapshot_json TEXT,
    updated_snapshot_json TEXT NOT NULL,
    contributor_id TEXT NOT NULL,
    contributor_username TEXT NOT NULL,
    approved_by_id TEXT NOT NULL,
    approved_by_username TEXT NOT NULL,
    action_type TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    target_page TEXT,
    target_query TEXT,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    user_a TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_b TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    UNIQUE(user_a, user_b)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    read_by_recipient INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_blocks (
    blocker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (blocker_id, blocked_id)
  );

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type TEXT NOT NULL,
    message_id TEXT,
    video_id TEXT,
    snippet TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    ban_reason_code TEXT,
    ban_custom_reason TEXT,
    resolved_by TEXT,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    page TEXT NOT NULL,
    query TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE(user_id, page, query)
  );

  CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    channel_name TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS video_likes (
    video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (video_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS video_comments (
    id TEXT PRIMARY KEY,
    video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_username TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS channel_subscriptions (
    channel_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subscriber_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (channel_user_id, subscriber_id)
  );

  CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id, created_at ASC);
  CREATE INDEX IF NOT EXISTS idx_suggestions_status ON suggestions(status, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_revisions_created ON revisions(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_videos_created ON videos(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_video_comments_video ON video_comments(video_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_subscriptions_subscriber ON channel_subscriptions(subscriber_id);
`);

export function isAdminEnvConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function hasAdminUser(): boolean {
  return Boolean(db.prepare("SELECT 1 FROM users WHERE role = 'admin' LIMIT 1").get());
}

export function checkpointDb(): void {
  try {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  } catch {
    // ignore checkpoint errors if db is closing
  }
}

export function seedInitialData(): void {
  const now = Date.now();

  // Only provision/sync the main john administrator when ADMIN_PASSWORD is supplied via environment.
  // Otherwise an atomic one-time first-run setup endpoint creates the administrator account.
  const envAdminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (envAdminPassword) {
    const existingMainJohn = db
      .prepare('SELECT id FROM users WHERE username_lower = ?')
      .get('john') as { id: string } | undefined;

    if (!existingMainJohn) {
      db.prepare(
        `INSERT INTO users (id, username, username_lower, password_hash, role, banned, created_at)
         VALUES (?, ?, ?, ?, 'admin', 0, ?)`
      ).run('usr_main_john', 'john', 'john', hashPassword(envAdminPassword), now);
    } else {
      db.prepare(`UPDATE users SET password_hash = ?, role = 'admin', banned = 0 WHERE id = ?`).run(
        hashPassword(envAdminPassword),
        existingMainJohn.id
      );
    }
  }

  // Seed or sync official baseline pages from knowledge.ts without overwriting pages edited via admin revisions
  const allBaselinePages = [
    ...baseArticles.map((art) => ({ ...art, isElementFlag: 0 })),
    ...periodicElements.map((el) => ({ ...buildElementArticle(el), isElementFlag: 1 })),
  ];

  const selectPageStmt = db.prepare(
    'SELECT title, category_json, keywords_json, short, formula, answer, body, learn_json, category_labels_json FROM pages WHERE id = ?'
  );
  const hasRevisionStmt = db.prepare('SELECT 1 FROM revisions WHERE page_id = ? LIMIT 1');
  const insertPage = db.prepare(
    `INSERT INTO pages (
      id, title, category_json, keywords_json, short, formula, answer, body,
      learn_json, category_labels_json, is_element, is_official, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  );
  const updateBaselinePage = db.prepare(
    `UPDATE pages SET
      title = ?, category_json = ?, keywords_json = ?, short = ?, formula = ?,
      answer = ?, body = ?, learn_json = ?, category_labels_json = ?, updated_at = ?
     WHERE id = ?`
  );

  db.exec('BEGIN');
  try {
    for (const art of allBaselinePages) {
      const existing = selectPageStmt.get(art.id) as
        | {
            title: string;
            category_json: string;
            keywords_json: string;
            short: string;
            formula: string | null;
            answer: string;
            body: string;
            learn_json: string;
            category_labels_json: string;
          }
        | undefined;

      const nextCategoryJson = JSON.stringify(art.category);
      const nextKeywordsJson = JSON.stringify(art.keywords);
      const nextLearnJson = JSON.stringify(art.learn ?? []);
      const nextCategoryLabelsJson = JSON.stringify(art.categoryLabels ?? art.category);

      if (!existing) {
        insertPage.run(
          art.id,
          art.title,
          nextCategoryJson,
          nextKeywordsJson,
          art.short,
          art.formula ?? null,
          art.answer,
          art.body,
          nextLearnJson,
          nextCategoryLabelsJson,
          art.isElementFlag,
          now
        );
      } else {
        const hasRevision = Boolean(hasRevisionStmt.get(art.id));
        const changed =
          existing.title !== art.title ||
          existing.category_json !== nextCategoryJson ||
          existing.keywords_json !== nextKeywordsJson ||
          existing.short !== art.short ||
          (existing.formula ?? null) !== (art.formula ?? null) ||
          existing.answer !== art.answer ||
          existing.body !== art.body ||
          existing.learn_json !== nextLearnJson ||
          existing.category_labels_json !== nextCategoryLabelsJson;

        if (!hasRevision && changed) {
          updateBaselinePage.run(
            art.title,
            JSON.stringify(art.category),
            JSON.stringify(art.keywords),
            art.short,
            art.formula ?? null,
            art.answer,
            art.body,
            JSON.stringify(art.learn ?? []),
            JSON.stringify(art.categoryLabels ?? art.category),
            now,
            art.id
          );
        }
      }
    }

    const activeBaselineIds = new Set(allBaselinePages.map((art) => art.id));
    const existingPages = db.prepare('SELECT id FROM pages').all() as { id: string }[];
    const deleteRemovedBaseline = db.prepare('DELETE FROM pages WHERE id = ?');
    for (const row of existingPages) {
      if (!activeBaselineIds.has(row.id) && !hasRevisionStmt.get(row.id)) {
        deleteRemovedBaseline.run(row.id);
      }
    }

    db.exec('COMMIT');
    checkpointDb();
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function rowToUserPublic(row: Record<string, unknown>): UserPublic {
  return {
    id: String(row.id),
    username: String(row.username),
    role: (row.role === 'admin' ? 'admin' : 'user') as UserRole,
    banned: Number(row.banned) === 1,
    banReason: (row.ban_reason as BanReasonCode | null) ?? null,
    banCustomReason: (row.ban_custom_reason as string | null) ?? null,
    createdAt: Number(row.created_at),
  };
}

export function rowToPage(row: Record<string, unknown>): PageRecord {
  return {
    id: String(row.id),
    title: String(row.title),
    category: JSON.parse(String(row.category_json)),
    keywords: JSON.parse(String(row.keywords_json)),
    short: String(row.short),
    formula: row.formula ? String(row.formula) : undefined,
    answer: String(row.answer),
    body: String(row.body),
    learn: JSON.parse(String(row.learn_json)),
    categoryLabels: JSON.parse(String(row.category_labels_json)),
    isElement: Number(row.is_element) === 1,
    isOfficial: Number(row.is_official) === 1,
    updatedAt: Number(row.updated_at),
  };
}

export function rowToSuggestion(row: Record<string, unknown>): SuggestionRecord {
  return {
    id: String(row.id),
    type: (row.type === 'new_page' ? 'new_page' : 'edit'),
    contributorId: String(row.contributor_id),
    contributorUsername: String(row.contributor_username),
    targetPageId: String(row.target_page_id),
    targetPageTitle: String(row.target_page_title),
    sectionName: String(row.section_name),
    originalContent: String(row.original_content),
    proposedTitle: String(row.proposed_title),
    proposedCategory: String(row.proposed_category),
    proposedContent: String(row.proposed_content),
    explanation: String(row.explanation),
    status: row.status as SuggestionRecord['status'],
    reviewedBy: row.reviewed_by ? String(row.reviewed_by) : null,
    reviewedByUsername: row.reviewed_by_username ? String(row.reviewed_by_username) : null,
    reviewNote: row.review_note ? String(row.review_note) : null,
    reviewedAt: row.reviewed_at ? Number(row.reviewed_at) : null,
    createdAt: Number(row.created_at),
  };
}

export function rowToRevision(row: Record<string, unknown>): RevisionRecord {
  return {
    id: String(row.id),
    pageId: String(row.page_id),
    pageTitle: String(row.page_title),
    suggestionId: row.suggestion_id ? String(row.suggestion_id) : null,
    previousSnapshot: row.previous_snapshot_json ? JSON.parse(String(row.previous_snapshot_json)) : null,
    updatedSnapshot: JSON.parse(String(row.updated_snapshot_json)),
    contributorId: String(row.contributor_id),
    contributorUsername: String(row.contributor_username),
    approvedById: String(row.approved_by_id),
    approvedByUsername: String(row.approved_by_username),
    actionType: row.action_type as RevisionRecord['actionType'],
    createdAt: Number(row.created_at),
  };
}

export function createNotification(params: {
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  targetPage?: string | null;
  targetQuery?: string | null;
}): void {
  db.prepare(
    `INSERT INTO notifications (id, user_id, category, title, body, target_page, target_query, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    makeId('notif'),
    params.userId,
    params.category,
    params.title,
    params.body,
    params.targetPage ?? null,
    params.targetQuery ?? null,
    Date.now()
  );
}

export function notifyAllAdmins(params: {
  title: string;
  body: string;
  targetPage?: string | null;
  targetQuery?: string | null;
}): void {
  const admins = db.prepare("SELECT id FROM users WHERE role = 'admin' AND banned = 0").all() as { id: string }[];
  for (const admin of admins) {
    createNotification({
      userId: admin.id,
      category: 'admin',
      title: params.title,
      body: params.body,
      targetPage: params.targetPage ?? 'admin',
      targetQuery: params.targetQuery ?? '',
    });
  }
}

export function rowToNotification(row: Record<string, unknown>): NotificationRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    category: row.category as NotificationCategory,
    title: String(row.title),
    body: String(row.body),
    targetPage: row.target_page ? String(row.target_page) : null,
    targetQuery: row.target_query !== null && row.target_query !== undefined ? String(row.target_query) : null,
    isRead: Number(row.is_read) === 1,
    createdAt: Number(row.created_at),
  };
}

export function listUserNotifications(user: UserPublic): NotificationRecord[] {
  // Non-admins can NEVER receive or read admin-category notifications
  const rows =
    user.role === 'admin'
      ? (db
          .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100')
          .all(user.id) as Record<string, unknown>[])
      : (db
          .prepare("SELECT * FROM notifications WHERE user_id = ? AND category != 'admin' ORDER BY created_at DESC LIMIT 100")
          .all(user.id) as Record<string, unknown>[]);
  return rows.map(rowToNotification);
}

export function listUserBookmarks(userId: string): BookmarkItem[] {
  const rows = db
    .prepare('SELECT id, page, query, title, created_at FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    page: String(r.page),
    query: String(r.query),
    title: String(r.title),
    createdAt: Number(r.created_at),
  }));
}

export function listUserConversations(userId: string): ConversationSummary[] {
  const convRows = db
    .prepare(
      `SELECT c.id, c.user_a, c.user_b, c.created_at,
        CASE WHEN c.user_a = ? THEN u_b.id ELSE u_a.id END as other_id,
        CASE WHEN c.user_a = ? THEN u_b.username ELSE u_a.username END as other_username
       FROM conversations c
       JOIN users u_a ON u_a.id = c.user_a
       JOIN users u_b ON u_b.id = c.user_b
       WHERE c.user_a = ? OR c.user_b = ?`
    )
    .all(userId, userId, userId, userId) as Record<string, unknown>[];

  const summaries: ConversationSummary[] = [];
  for (const row of convRows) {
    const convId = String(row.id);
    const otherId = String(row.other_id);
    const lastMsg = db
      .prepare('SELECT body, sender_id, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at DESC LIMIT 1')
      .get(convId) as { body: string; sender_id: string; created_at: number } | undefined;

    const unreadRow = db
      .prepare('SELECT COUNT(*) as c FROM messages WHERE conversation_id = ? AND recipient_id = ? AND read_by_recipient = 0')
      .get(convId, userId) as { c: number };

    const blockedByMe = Boolean(
      db.prepare('SELECT 1 FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?').get(userId, otherId)
    );
    const blockedMe = Boolean(
      db.prepare('SELECT 1 FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?').get(otherId, userId)
    );

    summaries.push({
      id: convId,
      otherUserId: otherId,
      otherUsername: String(row.other_username),
      lastMessageBody: lastMsg ? String(lastMsg.body) : '',
      lastSenderId: lastMsg ? String(lastMsg.sender_id) : '',
      lastMessageAt: lastMsg ? Number(lastMsg.created_at) : Number(row.created_at),
      unreadCount: Number(unreadRow.c),
      isBlockedByMe: blockedByMe,
      hasBlockedMe: blockedMe,
    });
  }

  summaries.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
  return summaries;
}

export function listConversationMessages(conversationId: string): MailMessage[] {
  const rows = db
    .prepare(
      `SELECT m.*, us.username as sender_username, ur.username as recipient_username
       FROM messages m
       JOIN users us ON us.id = m.sender_id
       JOIN users ur ON ur.id = m.recipient_id
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC`
    )
    .all(conversationId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    conversationId: String(r.conversation_id),
    senderId: String(r.sender_id),
    senderUsername: String(r.sender_username),
    recipientId: String(r.recipient_id),
    recipientUsername: String(r.recipient_username),
    body: String(r.body),
    createdAt: Number(r.created_at),
    readByRecipient: Number(r.read_by_recipient) === 1,
  }));
}

export function listReportsForAdmin(): ReportRecord[] {
  const rows = db
    .prepare(
      `SELECT r.*, ur.username as reporter_username, ud.username as reported_username,
              ud.banned as reported_banned, ud.ban_reason as reported_ban_reason
       FROM reports r
       JOIN users ur ON ur.id = r.reporter_id
       JOIN users ud ON ud.id = r.reported_user_id
       ORDER BY CASE WHEN r.status = 'open' THEN 0 ELSE 1 END, r.created_at DESC`
    )
    .all() as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    reporterId: String(r.reporter_id),
    reporterUsername: String(r.reporter_username),
    reportedUserId: String(r.reported_user_id),
    reportedUsername: String(r.reported_username),
    reportedUserBanned: Number(r.reported_banned) === 1,
    reportedUserBanReason: r.reported_ban_reason ? String(r.reported_ban_reason) : null,
    targetType: r.target_type as ReportRecord['targetType'],
    messageId: r.message_id ? String(r.message_id) : null,
    videoId: r.video_id ? String(r.video_id) : null,
    snippet: String(r.snippet),
    reason: String(r.reason),
    status: r.status as ReportRecord['status'],
    banReasonCode: (r.ban_reason_code as BanReasonCode | null) ?? null,
    banCustomReason: r.ban_custom_reason ? String(r.ban_custom_reason) : null,
    resolvedBy: r.resolved_by ? String(r.resolved_by) : null,
    createdAt: Number(r.created_at),
  }));
}

export function listVideos(viewerId?: string | null): VideoItem[] {
  const rows = db
    .prepare(
      `SELECT v.*,
        (SELECT COUNT(*) FROM video_likes vl WHERE vl.video_id = v.id) as likes_count,
        (SELECT COUNT(*) FROM video_comments vc WHERE vc.video_id = v.id) as comments_count,
        (SELECT COUNT(*) FROM channel_subscriptions cs WHERE cs.channel_user_id = v.author_id) as subscriber_count
       FROM videos v
       ORDER BY v.created_at DESC`
    )
    .all() as Record<string, unknown>[];

  const likedSet = new Set<string>();
  const subscribedSet = new Set<string>();
  if (viewerId) {
    const likedRows = db
      .prepare('SELECT video_id FROM video_likes WHERE user_id = ?')
      .all(viewerId) as { video_id: string }[];
    for (const lr of likedRows) likedSet.add(lr.video_id);

    const subRows = db
      .prepare('SELECT channel_user_id FROM channel_subscriptions WHERE subscriber_id = ?')
      .all(viewerId) as { channel_user_id: string }[];
    for (const sr of subRows) subscribedSet.add(sr.channel_user_id);
  }

  return rows.map((r) => ({
    id: String(r.id),
    authorId: String(r.author_id),
    channelName: String(r.channel_name),
    title: String(r.title),
    description: String(r.description),
    videoUrl: `/api/videos/file/${encodeURIComponent(String(r.file_name))}`,
    mimeType: String(r.mime_type),
    likesCount: Number(r.likes_count),
    viewerLiked: likedSet.has(String(r.id)),
    commentsCount: Number(r.comments_count),
    subscriberCount: Number(r.subscriber_count),
    viewerSubscribed: subscribedSet.has(String(r.author_id)),
    createdAt: Number(r.created_at),
  }));
}

export function listVideoComments(videoId: string): VideoComment[] {
  const rows = db
    .prepare(
      `SELECT id, video_id, author_id, author_username, body, created_at
       FROM video_comments
       WHERE video_id = ?
       ORDER BY created_at DESC`
    )
    .all(videoId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    videoId: String(r.video_id),
    authorId: String(r.author_id),
    authorUsername: String(r.author_username),
    body: String(r.body),
    createdAt: Number(r.created_at),
  }));
}
