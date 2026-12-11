export type UserRole = 'user' | 'admin';

export type BanReasonCode =
  | 'freakyness'
  | 'i am jealous on you'
  | 'cyberbullying'
  | 'discrimination'
  | 'other';

export const BAN_REASON_OPTIONS: BanReasonCode[] = [
  'freakyness',
  'i am jealous on you',
  'cyberbullying',
  'discrimination',
  'other',
];

export interface UserPublic {
  id: string;
  username: string;
  role: UserRole;
  banned: boolean;
  banReason: BanReasonCode | null;
  banCustomReason: string | null;
  createdAt: number;
}

export interface PageRecord {
  id: string;
  title: string;
  category: string[];
  keywords: string[];
  short: string;
  formula?: string;
  answer: string;
  body: string;
  learn: string[];
  categoryLabels?: string[];
  isElement?: boolean;
  isOfficial: boolean;
  updatedAt: number;
}

export type SuggestionType = 'edit' | 'new_page';
export type SuggestionStatus = 'pending' | 'accepted' | 'declined';

export interface SuggestionRecord {
  id: string;
  type: SuggestionType;
  contributorId: string;
  contributorUsername: string;
  targetPageId: string;
  targetPageTitle: string;
  sectionName: string;
  originalContent: string;
  proposedTitle: string;
  proposedCategory: string;
  proposedContent: string;
  explanation: string;
  status: SuggestionStatus;
  reviewedBy: string | null;
  reviewedByUsername: string | null;
  reviewNote: string | null;
  reviewedAt: number | null;
  createdAt: number;
}

export interface RevisionRecord {
  id: string;
  pageId: string;
  pageTitle: string;
  suggestionId: string | null;
  previousSnapshot: PageRecord | null;
  updatedSnapshot: PageRecord;
  contributorId: string;
  contributorUsername: string;
  approvedById: string;
  approvedByUsername: string;
  actionType: 'edit' | 'new_page' | 'restore';
  createdAt: number;
}

export type NotificationCategory = 'messages' | 'suggestions' | 'admin' | 'account';

export interface NotificationRecord {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  targetPage: string | null;
  targetQuery: string | null;
  isRead: boolean;
  createdAt: number;
}

export interface ConversationSummary {
  id: string;
  otherUserId: string;
  otherUsername: string;
  lastMessageBody: string;
  lastSenderId: string;
  lastMessageAt: number;
  unreadCount: number;
  isBlockedByMe: boolean;
  hasBlockedMe: boolean;
}

export interface MailMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderUsername: string;
  recipientId: string;
  recipientUsername: string;
  body: string;
  createdAt: number;
  readByRecipient: boolean;
}

export interface ReportRecord {
  id: string;
  reporterId: string;
  reporterUsername: string;
  reportedUserId: string;
  reportedUsername: string;
  reportedUserBanned: boolean;
  reportedUserBanReason: string | null;
  targetType: 'message' | 'account' | 'video';
  messageId: string | null;
  videoId: string | null;
  snippet: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  banReasonCode: BanReasonCode | null;
  banCustomReason: string | null;
  resolvedBy: string | null;
  createdAt: number;
}

export interface BookmarkItem {
  id: string;
  page: string;
  query: string;
  title: string;
  createdAt: number;
}

export interface VideoComment {
  id: string;
  videoId: string;
  authorId: string;
  authorUsername: string;
  body: string;
  createdAt: number;
}

export interface VideoItem {
  id: string;
  authorId: string;
  channelName: string;
  title: string;
  description: string;
  videoUrl: string;
  mimeType: string;
  likesCount: number;
  viewerLiked: boolean;
  commentsCount: number;
  subscriberCount: number;
  viewerSubscribed: boolean;
  createdAt: number;
}

export interface TabHistoryEntry {
  page: string;
  title: string;
  query: string;
}

export interface BrowserTab {
  id: string;
  title: string;
  page: string;
  query: string;
  history: TabHistoryEntry[];
  index: number;
}

export interface AskSource {
  title: string;
  uri: string;
}

export interface AskAiResponse {
  answer: string;
  sources: AskSource[];
  usedWebSearch: boolean;
}

