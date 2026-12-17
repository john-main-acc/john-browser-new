# JohnnoWatch Cloud Video Security Specification (Phase 0)

## 1. Data Invariants

1. **Public Published Video Invariant**: Any visitor or account can read/list `/videos/{videoId}` ONLY when `status == 'ready'`. In-progress uploads (`status == 'uploading'`) are strictly private to `ownerUid` or `isAdmin()`.
2. **Master Gate Subcollection Invariant**: Every read of `/videos/{videoId}/chunks/{chunkId}` or `/videos/{videoId}/comments/{commentId}` fetches `/videos/{videoId}` and requires `status == 'ready'` (or `ownerUid == request.auth.uid` / `isAdmin()`). Chunks can ONLY be created while the parent video exists, belongs to `request.auth.uid`, and has `status == 'uploading'`.
3. **Channel Ownership Invariant**: A channel ID must deterministically equal `'ch_' + request.auth.uid` on creation with `subscriberCount == 0`. A video cannot be created unless its `channelKey` exists and belongs to `request.auth.uid`.
4. **Atomic Counter Invariants**:
   - Incrementing/decrementing `videos/{videoId}.likesCount` MUST occur atomically in the same batch as creating/deleting `/videoLikes/{videoId}_{uid}` (`exists` / `existsAfter` / `getAfter`).
   - Incrementing/decrementing `videos/{videoId}.commentsCount` MUST occur atomically in the same batch as creating/deleting `/videos/{videoId}/comments/{lastCommentId}`.
   - Incrementing/decrementing `channels/{channelKey}.subscriberCount` MUST occur atomically in the same batch as creating/deleting `/channelSubscriptions/{channelKey}_{uid}` and users cannot subscribe to their own channel.
5. **Strict Key & Size Enforcement**: Every entity uses `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` per action on update, `isValidId` on single-doc path wildcards, and bounded `.size()` checks on every string and bytes field.
6. **Verified Identity & Temporal Integrity**: All writes require `request.auth != null && request.auth.token.email_verified == true`. All `createdAt` and `updatedAt` timestamps must strictly equal `request.time`. `ownerUid`, `id`, `channelKey`, and `createdAt` are immutable after creation.
7. **PII Isolation**: No email addresses, phone numbers, or private user fields are stored in any public video, channel, or comment collection.
8. **Terminal State Locking**: Once a `videoReports` document leaves `status == 'open'` (`resolved` or `dismissed`), no further client updates are permitted.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)

1. **Identity Spoofing on Video Create**: User `attacker_uid` attempts to create `/videos/vid_spoof` with `ownerUid: "victim_uid"`.
2. **Shadow Field Injection on Video Create**: Authenticated user attempts to create `/videos/vid_shadow` with valid required fields plus ghost field `isFeatured: true`.
3. **Unverified Email Spoof Attack**: User with `email: "ionut.tiberiu.hurduc@scraresvoda.ro"` and `email_verified: false` attempts to delete another user's video or write to `/admins`.
4. **Orphaned Video Upload (Missing Channel)**: Authenticated user attempts to create `/videos/vid_orphan` referencing non-existent `channelKey: "ch_nonexistent"`.
5. **Counter Inflation Without Atomic Like**: Authenticated user updates `/videos/vid_ready` with `likesCount: existing + 1` WITHOUT creating `/videoLikes/vid_ready_<uid>` in the same batch.
6. **Self-Subscription Cheat**: Channel owner attempts to subscribe to their own channel `/channels/ch_<uid>` via `/channelSubscriptions/ch_<uid>_<uid>`.
7. **Chunk Injection After Publish / By Non-Owner**: Non-owner attempts to write `/videos/vid_ready/chunks/chunk_0001`, or owner attempts to overwrite an existing chunk (`update`).
8. **Denial-of-Wallet Oversized Payload**: Authenticated user attempts to create a video with `title` > 140 chars or `posterDataUrl` > 60,000 chars or chunk `data` > 750,000 bytes.
9. **Path ID Poisoning**: Authenticated user attempts to create `/videos/bad$id!with..slashes` or a 200-char document ID.
10. **Temporal Integrity Forgery**: Authenticated user attempts to create a comment or video with a backdated `createdAt` timestamp instead of `request.time`.
11. **Query Scraping Private Likes/Reports**: User `attacker_uid` attempts `list` on `/videoLikes` or `/videoReports` without scoping to `ownerUid == request.auth.uid`.
12. **Terminal State Unlock / Value Poisoning**: Admin attempts to re-open a `videoReports` document already in `status: "resolved"`, or owner attempts to mutate immutable `ownerUid` or `likesCount` via the metadata edit action.
