/**
 * Phase 0 Security Test Specification for JohnnoWatch Cloud Video Firestore Rules.
 * Verifies all "Dirty Dozen" adversarial payloads return PERMISSION_DENIED.
 *
 * Run against the Firebase Emulator Suite with @firebase/rules-unit-testing when testing locally.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  actor: {
    uid: string | null;
    email?: string;
    emailVerified?: boolean;
    isAdmin?: boolean;
  };
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Video Create',
    collectionPath: '/videos/vid_spoof_01',
    operation: 'create',
    actor: { uid: 'attacker_uid', email: 'attacker@example.com', emailVerified: true },
    payload: {
      id: 'vid_spoof_01',
      ownerUid: 'victim_uid',
      channelKey: 'ch_victim_uid',
      channelName: 'victim',
      title: 'spoofed video',
      description: '',
      mimeType: 'video/mp4',
      fileSize: 1024,
      chunkCount: 1,
      posterDataUrl: '',
      status: 'uploading',
      likesCount: 0,
      commentsCount: 0,
      lastCommentId: '',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidVideo(incoming(), videoId) requires incoming().ownerUid == request.auth.uid',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Video Create',
    collectionPath: '/videos/vid_shadow_02',
    operation: 'create',
    actor: { uid: 'user_a', email: 'a@example.com', emailVerified: true },
    payload: {
      id: 'vid_shadow_02',
      ownerUid: 'user_a',
      channelKey: 'ch_user_a',
      channelName: 'usera',
      title: 'normal title',
      description: '',
      mimeType: 'video/mp4',
      fileSize: 1024,
      chunkCount: 1,
      posterDataUrl: '',
      status: 'uploading',
      likesCount: 0,
      commentsCount: 0,
      lastCommentId: '',
      isFeatured: true,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'data.keys().hasOnly([...]) rejects unknown ghost field isFeatured',
  },
  {
    id: 3,
    name: 'Unverified Admin Email Spoof Attack',
    collectionPath: '/videos/vid_victim_01',
    operation: 'delete',
    actor: {
      uid: 'spoof_uid',
      email: 'ionut.tiberiu.hurduc@scraresvoda.ro',
      emailVerified: false,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin() and isVerifiedUser() both mandate request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Orphaned Video Upload (Missing Channel)',
    collectionPath: '/videos/vid_orphan_04',
    operation: 'create',
    actor: { uid: 'user_no_channel', email: 'nc@example.com', emailVerified: true },
    payload: {
      id: 'vid_orphan_04',
      ownerUid: 'user_no_channel',
      channelKey: 'ch_user_no_channel',
      channelName: 'ghost',
      title: 'orphan video',
      description: '',
      mimeType: 'video/mp4',
      fileSize: 1024,
      chunkCount: 1,
      posterDataUrl: '',
      status: 'uploading',
      likesCount: 0,
      commentsCount: 0,
      lastCommentId: '',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Global Consistency Invariant requires exists(/channels/$(channelKey)) owned by caller',
  },
  {
    id: 5,
    name: 'Counter Inflation Without Atomic Like',
    collectionPath: '/videos/vid_ready_05',
    operation: 'update',
    actor: { uid: 'user_b', email: 'b@example.com', emailVerified: true },
    payload: {
      likesCount: 999,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Like action mandates likesCount == existing().likesCount + 1 and existsAfter(videoLikes/...)',
  },
  {
    id: 6,
    name: 'Self-Subscription Cheat',
    collectionPath: '/channelSubscriptions/ch_user_a_user_a',
    operation: 'create',
    actor: { uid: 'user_a', email: 'a@example.com', emailVerified: true },
    payload: {
      channelKey: 'ch_user_a',
      channelName: 'usera',
      ownerUid: 'user_a',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'channelSubscriptions create forbids subscribing when channel.ownerUid == request.auth.uid',
  },
  {
    id: 7,
    name: 'Chunk Injection by Non-Owner or Chunk Mutation',
    collectionPath: '/videos/vid_ready_05/chunks/chunk_0000',
    operation: 'update',
    actor: { uid: 'user_b', email: 'b@example.com', emailVerified: true },
    payload: {
      index: 0,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Video chunks have allow update: if false and create requires parent owner + uploading status',
  },
  {
    id: 8,
    name: 'Denial-of-Wallet Oversized Title or Poster',
    collectionPath: '/videos/vid_huge_08',
    operation: 'create',
    actor: { uid: 'user_a', email: 'a@example.com', emailVerified: true },
    payload: {
      id: 'vid_huge_08',
      ownerUid: 'user_a',
      channelKey: 'ch_user_a',
      channelName: 'usera',
      title: 'x'.repeat(250),
      description: '',
      mimeType: 'video/mp4',
      fileSize: 1024,
      chunkCount: 1,
      posterDataUrl: 'data:image/jpeg;base64,' + 'A'.repeat(70000),
      status: 'uploading',
      likesCount: 0,
      commentsCount: 0,
      lastCommentId: '',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidVideo enforces title.size() <= 140 and posterDataUrl.size() <= 60000',
  },
  {
    id: 9,
    name: 'Path ID Poisoning',
    collectionPath: '/videos/bad$id!poisoning',
    operation: 'create',
    actor: { uid: 'user_a', email: 'a@example.com', emailVerified: true },
    payload: {
      id: 'bad$id!poisoning',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(videoId) enforces ^[a-zA-Z0-9_\\-]+$ and size() <= 128',
  },
  {
    id: 10,
    name: 'Temporal Integrity Backdated Timestamp',
    collectionPath: '/videos/vid_ready_05/comments/cmt_fake_10',
    operation: 'create',
    actor: { uid: 'user_b', email: 'b@example.com', emailVerified: true },
    payload: {
      id: 'cmt_fake_10',
      videoId: 'vid_ready_05',
      ownerUid: 'user_b',
      authorUsername: 'userb',
      body: 'backdated comment',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Comments create requires incoming().createdAt == request.time',
  },
  {
    id: 11,
    name: 'Unscoped Query Scraping of Private Likes',
    collectionPath: '/videoLikes',
    operation: 'list',
    actor: { uid: 'attacker_uid', email: 'attacker@example.com', emailVerified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'allow list on /videoLikes enforces resource.data.ownerUid == request.auth.uid',
  },
  {
    id: 12,
    name: 'Terminal State Unlock on Resolved Video Report',
    collectionPath: '/videoReports/rep_resolved_12',
    operation: 'update',
    actor: {
      uid: 'admin_uid',
      email: 'ionut.tiberiu.hurduc@scraresvoda.ro',
      emailVerified: true,
      isAdmin: true,
    },
    payload: {
      status: 'open',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'videoReports update requires existing().status == "open" (terminal state lock)',
  },
];
