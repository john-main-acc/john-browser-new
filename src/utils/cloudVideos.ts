import type { User as FirebaseUser } from 'firebase/auth';
import {
  Bytes,
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { VideoComment, VideoItem } from '../../shared/types';
import { OperationType, db, handleFirestoreError, isQuotaExceededError } from '../firebase';
import { getCachedBlobUrl, removeVideoFromCache, saveVideoToCache } from './videoCache';

// Schema boundary constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const MAX_CLOUD_VIDEO_BYTES = 31_457_280; // 30 MiB
export const CLOUD_CHUNK_BYTES = 500_000; // 500 KB per chunk doc (<= 750,000 byte rule cap)
export const MAX_CHUNK_COUNT = 64; // Supports up to 30 MiB at 500 KB/chunk
export const MAX_TITLE_LENGTH = 140;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_CHANNEL_NAME_LENGTH = 40;
export const MAX_POSTER_DATA_URL_LENGTH = 60_000;
export const MAX_COMMENT_LENGTH = 1000;
export const MAX_REPORT_REASON_LENGTH = 1000;

export const ALLOWED_CLOUD_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
]);

export interface CloudVideoRecord {
  id: string;
  ownerUid: string;
  channelKey: string;
  channelName: string;
  title: string;
  description: string;
  mimeType: string;
  fileSize: number;
  chunkCount: number;
  posterDataUrl: string;
  status: 'uploading' | 'ready';
  likesCount: number;
  commentsCount: number;
  lastCommentId: string;
  createdAt: number;
  updatedAt: number;
}

export interface CloudChannelInfo {
  channelKey: string;
  ownerUid: string;
  channelName: string;
  subscriberCount: number;
}

function makeSafeId(prefix: string): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val;
  }
  if (val && typeof val === 'object' && 'seconds' in val) {
    const secs = Number((val as { seconds: unknown }).seconds);
    if (Number.isFinite(secs)) return secs * 1000;
  }
  return Date.now();
}

function isRetryableWriteError(error: unknown): boolean {
  if (isQuotaExceededError(error)) return false;
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  if (msg.includes('permission') || msg.includes('invalid-argument') || msg.includes('unauthenticated')) {
    return false;
  }
  return (
    msg.includes('unavailable') ||
    msg.includes('deadline-exceeded') ||
    msg.includes('aborted') ||
    msg.includes('internal') ||
    msg.includes('network') ||
    msg.includes('offline') ||
    msg.includes('timeout')
  );
}

async function withWriteRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt >= maxAttempts || !isRetryableWriteError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * attempt));
    }
  }
  throw lastErr;
}

export function resolveVideoMimeType(file: File | { type?: string; name?: string }): string | null {
  const rawBase = (file.type || '').split(';')[0].trim().toLowerCase();
  if (rawBase === 'video/x-m4v' || rawBase === 'video/mp4v-es') return 'video/mp4';
  if (ALLOWED_CLOUD_VIDEO_MIMES.has(rawBase)) return rawBase;
  const name = (file.name || '').toLowerCase();
  if (name.endsWith('.mp4') || name.endsWith('.m4v')) return 'video/mp4';
  if (name.endsWith('.webm')) return 'video/webm';
  if (name.endsWith('.ogv') || name.endsWith('.ogg')) return 'video/ogg';
  if (name.endsWith('.mov')) return 'video/quicktime';
  return null;
}

export function derivePublicDisplayName(
  preferredName: string | null | undefined,
  fbUser: FirebaseUser | null
): string {
  const cleanPreferred = (preferredName || '').trim().replace(/\s+/g, ' ');
  if (cleanPreferred) {
    return cleanPreferred.slice(0, MAX_CHANNEL_NAME_LENGTH);
  }
  const displayName = (fbUser?.displayName || '').trim().replace(/\s+/g, ' ');
  if (displayName) {
    return displayName.slice(0, MAX_CHANNEL_NAME_LENGTH);
  }
  return 'john viewer';
}

export function sanitizePosterDataUrl(dataUrl?: string): string {
  if (!dataUrl || typeof dataUrl !== 'string') return '';
  if (!dataUrl.startsWith('data:image/jpeg;base64,')) return '';
  if (dataUrl.length > MAX_POSTER_DATA_URL_LENGTH) return '';
  return dataUrl;
}

export async function generateCompactPosterFromFile(file: Blob): Promise<string> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return '';
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = url;

    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => resolve(), 2500);
      video.onloadeddata = () => {
        if (Number.isFinite(video.duration) && video.duration > 0.3) {
          try {
            video.currentTime = Math.min(0.4, video.duration * 0.15);
            return;
          } catch {
            // fall through
          }
        }
        window.clearTimeout(timeout);
        resolve();
      };
      video.onseeked = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error('poster load failed'));
      };
    });

    if (!video.videoWidth || !video.videoHeight) return '';
    const targetW = 280;
    const targetH = Math.max(80, Math.round((video.videoHeight / video.videoWidth) * targetW));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(video, 0, 0, targetW, targetH);

    for (const quality of [0.62, 0.48, 0.34]) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= MAX_POSTER_DATA_URL_LENGTH) {
        return dataUrl;
      }
    }
    return '';
  } catch {
    return '';
  } finally {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
}

export function subscribeToCloudVideos(
  onVideos: (videos: CloudVideoRecord[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'videos';
  const q = query(collection(db, path), where('status', '==', 'ready'), limit(80));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CloudVideoRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        items.push({
          id: String(d.id || docSnap.id),
          ownerUid: String(d.ownerUid || ''),
          channelKey: String(d.channelKey || ''),
          channelName: String(d.channelName || 'john viewer'),
          title: String(d.title || 'untitled'),
          description: String(d.description || ''),
          mimeType: String(d.mimeType || 'video/mp4'),
          fileSize: Number(d.fileSize) || 0,
          chunkCount: Number(d.chunkCount) || 1,
          posterDataUrl: String(d.posterDataUrl || ''),
          status: d.status === 'ready' ? 'ready' : 'uploading',
          likesCount: Math.max(0, Number(d.likesCount) || 0),
          commentsCount: Math.max(0, Number(d.commentsCount) || 0),
          lastCommentId: String(d.lastCommentId || ''),
          createdAt: timestampToMs(d.createdAt),
          updatedAt: timestampToMs(d.updatedAt),
        });
      });
      items.sort((a, b) => b.createdAt - a.createdAt);
      onVideos(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function fetchChannelsMap(): Promise<Record<string, CloudChannelInfo>> {
  const path = 'channels';
  try {
    const q = query(collection(db, path), where('subscriberCount', '>=', 0), limit(100));
    const snap = await getDocs(q);
    const out: Record<string, CloudChannelInfo> = {};
    snap.forEach((d) => {
      const data = d.data();
      const channelKey = String(data.channelKey || d.id);
      out[channelKey] = {
        channelKey,
        ownerUid: String(data.ownerUid || ''),
        channelName: String(data.channelName || 'channel'),
        subscriberCount: Math.max(0, Number(data.subscriberCount) || 0),
      };
    });
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserWatchInteractions(uid: string): Promise<{
  likedVideoIds: Set<string>;
  subscribedChannelKeys: Set<string>;
}> {
  const likedVideoIds = new Set<string>();
  const subscribedChannelKeys = new Set<string>();

  try {
    const likesQ = query(collection(db, 'videoLikes'), where('ownerUid', '==', uid), limit(200));
    const likesSnap = await getDocs(likesQ);
    likesSnap.forEach((d) => {
      const videoId = String(d.data().videoId || '');
      if (videoId) likedVideoIds.add(videoId);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'videoLikes');
  }

  try {
    const subsQ = query(
      collection(db, 'channelSubscriptions'),
      where('ownerUid', '==', uid),
      limit(200)
    );
    const subsSnap = await getDocs(subsQ);
    subsSnap.forEach((d) => {
      const channelKey = String(d.data().channelKey || '');
      if (channelKey) subscribedChannelKeys.add(channelKey);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'channelSubscriptions');
  }

  return { likedVideoIds, subscribedChannelKeys };
}

export async function ensureUserChannel(
  fbUser: FirebaseUser,
  preferredChannelName: string
): Promise<{ channelKey: string; channelName: string }> {
  const channelKey = `ch_${fbUser.uid}`;
  const channelName = derivePublicDisplayName(preferredChannelName, fbUser);
  const path = `channels/${channelKey}`;
  const ref = doc(db, 'channels', channelKey);

  try {
    const existing = await withWriteRetry(() => getDoc(ref));
    if (!existing.exists()) {
      await withWriteRetry(() =>
        setDoc(ref, {
          channelKey,
          ownerUid: fbUser.uid,
          channelName,
          subscriberCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else if (existing.data().channelName !== channelName) {
      await withWriteRetry(() =>
        updateDoc(ref, {
          channelName,
          updatedAt: serverTimestamp(),
        })
      );
    }
    return { channelKey, channelName };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function uploadVideoToCloud(params: {
  file: File;
  title: string;
  description: string;
  posterDataUrl?: string;
  preferredChannelName?: string | null;
  fbUser: FirebaseUser;
  onProgress?: (percent: number) => void;
}): Promise<string> {
  const { file, fbUser, onProgress } = params;
  if (!fbUser.emailVerified) {
    throw new Error('your Google account email must be verified to upload cloud videos.');
  }

  const mimeType = resolveVideoMimeType(file);
  if (!mimeType) {
    throw new Error('unsupported video format. use mp4, webm, ogg, or mov.');
  }
  if (file.size <= 0 || file.size > MAX_CLOUD_VIDEO_BYTES) {
    throw new Error('cloud videos must be 30mb or smaller.');
  }

  const cleanTitle = params.title.trim().toLowerCase().slice(0, MAX_TITLE_LENGTH);
  if (!cleanTitle) {
    throw new Error('video title is required.');
  }
  const cleanDescription = params.description.trim().slice(0, MAX_DESCRIPTION_LENGTH);

  const chunkCount = Math.ceil(file.size / CLOUD_CHUNK_BYTES);
  if (chunkCount < 1 || chunkCount > MAX_CHUNK_COUNT) {
    throw new Error('cloud videos must be 30mb or smaller.');
  }

  onProgress?.(2);
  let safePoster = sanitizePosterDataUrl(params.posterDataUrl);
  if (!safePoster) {
    safePoster = sanitizePosterDataUrl(await generateCompactPosterFromFile(file));
  }

  const { channelKey, channelName } = await ensureUserChannel(
    fbUser,
    derivePublicDisplayName(params.preferredChannelName, fbUser)
  );

  const videoId = makeSafeId('vid');
  const videoPath = `videos/${videoId}`;
  const videoRef = doc(db, 'videos', videoId);

  try {
    await withWriteRetry(() =>
      setDoc(videoRef, {
        id: videoId,
        ownerUid: fbUser.uid,
        channelKey,
        channelName,
        title: cleanTitle,
        description: cleanDescription,
        mimeType,
        fileSize: file.size,
        chunkCount,
        posterDataUrl: safePoster,
        status: 'uploading',
        likesCount: 0,
        commentsCount: 0,
        lastCommentId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, videoPath);
  }

  const uploadedChunkIds: string[] = [];
  try {
    const buffer = await file.arrayBuffer();
    const fullBytes = new Uint8Array(buffer);
    let completed = 0;

    // Upload 500 KB chunks 2 at a time with automatic retry for mobile & iframe reliability
    const BATCH_CONCURRENCY = 2;
    for (let start = 0; start < chunkCount; start += BATCH_CONCURRENCY) {
      const sliceJobs: Promise<void>[] = [];
      for (let i = start; i < Math.min(chunkCount, start + BATCH_CONCURRENCY); i += 1) {
        const byteStart = i * CLOUD_CHUNK_BYTES;
        const byteEnd = Math.min(fullBytes.byteLength, byteStart + CLOUD_CHUNK_BYTES);
        const chunkBytes = fullBytes.slice(byteStart, byteEnd);
        const chunkId = `chunk_${String(i).padStart(4, '0')}`;
        const chunkPath = `videos/${videoId}/chunks/${chunkId}`;
        const chunkRef = doc(db, 'videos', videoId, 'chunks', chunkId);

        sliceJobs.push(
          withWriteRetry(() =>
            setDoc(chunkRef, {
              videoId,
              ownerUid: fbUser.uid,
              index: i,
              data: Bytes.fromUint8Array(chunkBytes),
              createdAt: serverTimestamp(),
            })
          )
            .then(() => {
              uploadedChunkIds.push(chunkId);
              completed += 1;
              onProgress?.(Math.min(95, Math.round(5 + (completed / chunkCount) * 90)));
            })
            .catch((err) => {
              handleFirestoreError(err, OperationType.CREATE, chunkPath);
            })
        );
      }
      await Promise.all(sliceJobs);
    }

    try {
      await withWriteRetry(() =>
        updateDoc(videoRef, {
          status: 'ready',
          posterDataUrl: safePoster,
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, videoPath);
    }

    onProgress?.(100);

    // Cache locally right away so uploader plays immediately with zero cloud chunk reads
    const metaForCache: VideoItem = {
      id: videoId,
      authorId: channelKey,
      channelName,
      title: cleanTitle,
      description: cleanDescription,
      videoUrl: `cloud://${videoId}`,
      mimeType,
      likesCount: 0,
      viewerLiked: false,
      commentsCount: 0,
      subscriberCount: 0,
      viewerSubscribed: false,
      createdAt: Date.now(),
    };
    await saveVideoToCache(metaForCache, file, false, safePoster || undefined);

    return videoId;
  } catch (err) {
    // Best-effort cleanup of incomplete upload
    await Promise.allSettled(
      uploadedChunkIds.map((cid) => deleteDoc(doc(db, 'videos', videoId, 'chunks', cid)))
    );
    await deleteDoc(videoRef).catch(() => {});
    throw err;
  }
}

export async function loadCloudVideoBlobUrl(video: CloudVideoRecord): Promise<string> {
  // 1. Check local IndexedDB speed cache first (0 Firestore reads!)
  const cachedUrl = await getCachedBlobUrl(video.id);
  if (cachedUrl) {
    return cachedUrl;
  }

  // 2. Fetch chunks from Cloud Firestore (sorted client-side by index to avoid any index requirement)
  const chunksPath = `videos/${video.id}/chunks`;
  let chunksSnap;
  try {
    const q = query(collection(db, 'videos', video.id, 'chunks'), limit(MAX_CHUNK_COUNT));
    chunksSnap = await withWriteRetry(() => getDocs(q));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, chunksPath);
  }

  const orderedParts: { index: number; bytes: Uint8Array }[] = [];
  chunksSnap.forEach((docSnap) => {
    const d = docSnap.data();
    const raw = d.data;
    if (raw instanceof Bytes) {
      orderedParts.push({
        index: Number(d.index) || 0,
        bytes: raw.toUint8Array(),
      });
    }
  });

  if (orderedParts.length === 0) {
    throw new Error('cloud video data chunks could not be found.');
  }

  orderedParts.sort((a, b) => a.index - b.index);
  const blobParts: BlobPart[] = orderedParts.map((part) => {
    const copy = new Uint8Array(part.bytes.byteLength);
    copy.set(part.bytes);
    return copy.buffer;
  });
  const blob = new Blob(blobParts, { type: video.mimeType || 'video/mp4' });

  // Cache assembled video in IndexedDB so repeat watches don't re-read Firestore
  const metaForCache: VideoItem = {
    id: video.id,
    authorId: video.channelKey,
    channelName: video.channelName,
    title: video.title,
    description: video.description,
    videoUrl: `cloud://${video.id}`,
    mimeType: video.mimeType,
    likesCount: video.likesCount,
    viewerLiked: false,
    commentsCount: video.commentsCount,
    subscriberCount: 0,
    viewerSubscribed: false,
    createdAt: video.createdAt,
  };
  void saveVideoToCache(metaForCache, blob, false, video.posterDataUrl || undefined);

  return URL.createObjectURL(blob);
}

export async function updateCloudVideoPoster(videoId: string, posterDataUrl: string): Promise<void> {
  const safePoster = sanitizePosterDataUrl(posterDataUrl);
  if (!safePoster) return;
  const path = `videos/${videoId}`;
  try {
    await updateDoc(doc(db, 'videos', videoId), {
      posterDataUrl: safePoster,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleCloudVideoLike(
  videoId: string,
  currentlyLiked: boolean,
  fbUser: FirebaseUser
): Promise<boolean> {
  const likeId = `${videoId}_${fbUser.uid}`;
  const likeRef = doc(db, 'videoLikes', likeId);
  const videoRef = doc(db, 'videos', videoId);
  const batch = writeBatch(db);

  if (currentlyLiked) {
    batch.delete(likeRef);
    batch.update(videoRef, {
      likesCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(likeRef, {
      videoId,
      ownerUid: fbUser.uid,
      createdAt: serverTimestamp(),
    });
    batch.update(videoRef, {
      likesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return !currentlyLiked;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `videoLikes/${likeId}`);
  }
}

export async function toggleCloudChannelSubscription(
  channelKey: string,
  channelName: string,
  currentlySubscribed: boolean,
  fbUser: FirebaseUser
): Promise<boolean> {
  const subId = `${channelKey}_${fbUser.uid}`;
  const subRef = doc(db, 'channelSubscriptions', subId);
  const channelRef = doc(db, 'channels', channelKey);
  const batch = writeBatch(db);

  if (currentlySubscribed) {
    batch.delete(subRef);
    batch.update(channelRef, {
      subscriberCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(subRef, {
      channelKey,
      channelName: channelName.slice(0, MAX_CHANNEL_NAME_LENGTH),
      ownerUid: fbUser.uid,
      createdAt: serverTimestamp(),
    });
    batch.update(channelRef, {
      subscriberCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return !currentlySubscribed;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `channelSubscriptions/${subId}`);
  }
}

export function subscribeToVideoComments(
  videoId: string,
  onComments: (comments: VideoComment[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = `videos/${videoId}/comments`;
  // Sort client-side by createdAt desc to avoid custom subcollection index dependency
  const q = query(collection(db, 'videos', videoId, 'comments'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: VideoComment[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: String(d.id || docSnap.id),
          videoId: String(d.videoId || videoId),
          authorId: String(d.ownerUid || ''),
          authorUsername: String(d.authorUsername || 'viewer'),
          body: String(d.body || ''),
          createdAt: timestampToMs(d.createdAt),
        });
      });
      list.sort((a, b) => b.createdAt - a.createdAt);
      onComments(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function addCloudVideoComment(params: {
  videoId: string;
  body: string;
  preferredAuthorName?: string | null;
  fbUser: FirebaseUser;
}): Promise<void> {
  const { videoId, fbUser } = params;
  const cleanBody = params.body.trim().slice(0, MAX_COMMENT_LENGTH);
  if (!cleanBody) {
    throw new Error('write a comment first.');
  }
  const authorUsername = derivePublicDisplayName(params.preferredAuthorName, fbUser);
  const commentId = makeSafeId('vcm');
  const commentRef = doc(db, 'videos', videoId, 'comments', commentId);
  const videoRef = doc(db, 'videos', videoId);

  const batch = writeBatch(db);
  batch.set(commentRef, {
    id: commentId,
    videoId,
    ownerUid: fbUser.uid,
    authorUsername,
    body: cleanBody,
    createdAt: serverTimestamp(),
  });
  batch.update(videoRef, {
    commentsCount: increment(1),
    lastCommentId: commentId,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `videos/${videoId}/comments/${commentId}`);
  }
}

export async function deleteCloudVideoComment(videoId: string, commentId: string): Promise<void> {
  const commentRef = doc(db, 'videos', videoId, 'comments', commentId);
  const videoRef = doc(db, 'videos', videoId);

  const batch = writeBatch(db);
  batch.delete(commentRef);
  batch.update(videoRef, {
    commentsCount: increment(-1),
    lastCommentId: commentId,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `videos/${videoId}/comments/${commentId}`);
  }
}

export async function deleteCloudVideo(videoId: string): Promise<void> {
  // Clean up subcollections first while parent video exists (Master Gate)
  try {
    const chunksSnap = await getDocs(
      query(collection(db, 'videos', videoId, 'chunks'), limit(MAX_CHUNK_COUNT))
    );
    if (!chunksSnap.empty) {
      const batch = writeBatch(db);
      chunksSnap.forEach((docSnap) => batch.delete(docSnap.ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `videos/${videoId}/chunks`);
  }

  try {
    const commentsSnap = await getDocs(
      query(collection(db, 'videos', videoId, 'comments'), limit(100))
    );
    if (!commentsSnap.empty) {
      const batch = writeBatch(db);
      commentsSnap.forEach((docSnap) => batch.delete(docSnap.ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `videos/${videoId}/comments`);
  }

  try {
    await deleteDoc(doc(db, 'videos', videoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `videos/${videoId}`);
  }

  await removeVideoFromCache(videoId);
}

export async function reportCloudVideo(params: {
  video: CloudVideoRecord;
  reason: string;
  preferredReporterName?: string | null;
  fbUser: FirebaseUser;
}): Promise<void> {
  const { video, fbUser } = params;
  const cleanReason = params.reason.trim().slice(0, MAX_REPORT_REASON_LENGTH);
  if (!cleanReason) {
    throw new Error('enter a reason for reporting.');
  }
  const reportId = makeSafeId('rep');
  const reportRef = doc(db, 'videoReports', reportId);

  try {
    await setDoc(reportRef, {
      id: reportId,
      videoId: video.id,
      videoTitle: video.title.slice(0, MAX_TITLE_LENGTH),
      channelName: video.channelName.slice(0, MAX_CHANNEL_NAME_LENGTH),
      ownerUid: fbUser.uid,
      reporterName: derivePublicDisplayName(params.preferredReporterName, fbUser),
      reason: cleanReason,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `videoReports/${reportId}`);
  }
}
