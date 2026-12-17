import type { VideoItem } from '../../shared/types';

const DB_NAME = 'johnnowatch_video_cache_v1';
const STORE_NAME = 'videos';
const MAX_CACHE_BYTES = 31 * 1024 * 1024; // Aligns safely with 32MB proxy cap
const IDB_TIMEOUT_MS = 3500;

interface CachedVideoRecord {
  id: string;
  meta: VideoItem;
  blob?: Blob;
  arrayBuffer?: ArrayBuffer;
  mimeType?: string;
  posterDataUrl?: string;
  uploadedLocally?: boolean;
  cachedAt: number;
}

const activePrecacheIds = new Set<string>();

function withTimeout<T>(promise: Promise<T>, fallback: T, ms = IDB_TIMEOUT_MS): Promise<T> {
  return new Promise((resolve) => {
    let settled = false;
    const timer =
      typeof window !== 'undefined'
        ? window.setTimeout(() => {
            if (!settled) {
              settled = true;
              resolve(fallback);
            }
          }, ms)
        : null;
    promise
      .then((val) => {
        if (!settled) {
          settled = true;
          if (timer !== null) window.clearTimeout(timer);
          resolve(val);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          if (timer !== null) window.clearTimeout(timer);
          resolve(fallback);
        }
      });
  });
}

function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return withTimeout(
    new Promise<IDBDatabase | null>((resolve) => {
      try {
        const req = window.indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    }),
    null
  );
}

function getRecord(db: IDBDatabase, id: string): Promise<CachedVideoRecord | undefined> {
  return withTimeout(
    new Promise<CachedVideoRecord | undefined>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result as CachedVideoRecord | undefined);
        req.onerror = () => resolve(undefined);
        tx.onabort = () => resolve(undefined);
      } catch {
        resolve(undefined);
      }
    }),
    undefined
  );
}

function getAllRecords(db: IDBDatabase): Promise<CachedVideoRecord[]> {
  return withTimeout(
    new Promise<CachedVideoRecord[]>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () =>
          resolve(Array.isArray(req.result) ? (req.result as CachedVideoRecord[]) : []);
        req.onerror = () => resolve([]);
        tx.onabort = () => resolve([]);
      } catch {
        resolve([]);
      }
    }),
    []
  );
}

function tryPutRaw(db: IDBDatabase, record: CachedVideoRecord): Promise<boolean> {
  return withTimeout(
    new Promise<boolean>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    }),
    false
  );
}

async function putRecord(db: IDBDatabase, record: CachedVideoRecord): Promise<void> {
  const ok = await tryPutRaw(db, record);
  if (!ok && record.blob && !record.arrayBuffer) {
    // Some embedded/WebKit IndexedDB implementations reject Blob cloning in iframes; fall back to ArrayBuffer
    try {
      const buf = await record.blob.arrayBuffer();
      await tryPutRaw(db, {
        ...record,
        blob: undefined,
        arrayBuffer: buf,
        mimeType: record.mimeType || record.blob.type || record.meta.mimeType || 'video/mp4',
      });
    } catch {
      // ignore fallback error
    }
  }
}

function extractRecordBlob(rec: CachedVideoRecord | undefined): Blob | null {
  if (!rec) return null;
  if (rec.blob && rec.blob.size > 0) {
    return rec.blob;
  }
  if (rec.arrayBuffer && rec.arrayBuffer.byteLength > 0) {
    return new Blob([rec.arrayBuffer], {
      type: rec.mimeType || rec.meta.mimeType || 'video/mp4',
    });
  }
  return null;
}

export async function saveVideoToCache(
  video: VideoItem,
  blob?: Blob,
  uploadedLocally = false,
  posterDataUrl?: string
): Promise<void> {
  const db = await openCacheDb();
  if (!db) return;
  try {
    const existing = await getRecord(db, video.id);
    const validIncoming = blob && blob.size > 0 && blob.size <= MAX_CACHE_BYTES ? blob : undefined;
    const existingBlob = existing?.blob;
    const existingBuffer = existing?.arrayBuffer;

    const record: CachedVideoRecord = {
      id: video.id,
      meta: {
        ...video,
        videoUrl: video.videoUrl.startsWith('blob:')
          ? existing?.meta.videoUrl || video.videoUrl
          : video.videoUrl,
      },
      blob: validIncoming ?? (existingBuffer ? undefined : existingBlob),
      arrayBuffer: validIncoming ? undefined : existingBuffer,
      mimeType: validIncoming?.type || existing?.mimeType || video.mimeType,
      posterDataUrl: posterDataUrl || existing?.posterDataUrl,
      uploadedLocally: uploadedLocally || Boolean(existing?.uploadedLocally),
      cachedAt: Date.now(),
    };
    await putRecord(db, record);
  } finally {
    db.close();
  }
}

export async function savePosterToCache(videoId: string, posterDataUrl: string): Promise<void> {
  if (!posterDataUrl) return;
  const db = await openCacheDb();
  if (!db) return;
  try {
    const existing = await getRecord(db, videoId);
    if (!existing) return;
    if (existing.posterDataUrl === posterDataUrl) return;
    await putRecord(db, {
      ...existing,
      posterDataUrl,
    });
  } finally {
    db.close();
  }
}

export async function getCachedPosterMap(videoIds: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (videoIds.length === 0) return out;
  const db = await openCacheDb();
  if (!db) return out;
  try {
    const records = await getAllRecords(db);
    const wanted = new Set(videoIds);
    for (const rec of records) {
      if (wanted.has(rec.id) && rec.posterDataUrl) {
        out[rec.id] = rec.posterDataUrl;
      }
    }
    return out;
  } finally {
    db.close();
  }
}

export async function cacheWatchedVideoFromUrl(video: VideoItem): Promise<void> {
  if (!video.videoUrl || video.videoUrl.startsWith('blob:')) return;
  if (activePrecacheIds.has(video.id)) return;
  activePrecacheIds.add(video.id);

  try {
    const db = await openCacheDb();
    if (!db) return;
    try {
      const existing = await getRecord(db, video.id);
      if (extractRecordBlob(existing)) {
        return;
      }
    } finally {
      db.close();
    }

    const res = await fetch(video.videoUrl, { credentials: 'include' });
    if (!res.ok) return;
    const blob = await res.blob();
    if (!blob || blob.size === 0 || blob.size > MAX_CACHE_BYTES) return;
    await saveVideoToCache(video, blob, false);
  } catch {
    // ignore transient download errors while caching
  } finally {
    activePrecacheIds.delete(video.id);
  }
}

export async function precacheVideosInBackground(videos: VideoItem[]): Promise<void> {
  for (const vid of videos) {
    if (!vid.videoUrl || vid.videoUrl.startsWith('blob:')) continue;
    await cacheWatchedVideoFromUrl(vid);
  }
}

export async function getCachedBlobUrl(videoId: string): Promise<string | null> {
  const db = await openCacheDb();
  if (!db) return null;
  try {
    const rec = await getRecord(db, videoId);
    const blob = extractRecordBlob(rec);
    if (!blob) return null;
    return URL.createObjectURL(blob);
  } finally {
    db.close();
  }
}

export async function getCachedBlob(videoId: string): Promise<Blob | null> {
  const db = await openCacheDb();
  if (!db) return null;
  try {
    const rec = await getRecord(db, videoId);
    return extractRecordBlob(rec);
  } finally {
    db.close();
  }
}

export async function syncServerVideosWithCache(serverVideos: VideoItem[]): Promise<{
  videos: VideoItem[];
  localIds: Set<string>;
  objectUrls: string[];
  posters: Record<string, string>;
}> {
  const db = await openCacheDb();
  if (!db) {
    return { videos: serverVideos, localIds: new Set(), objectUrls: [], posters: {} };
  }

  try {
    const existingRecords = await getAllRecords(db);
    const existingById = new Map(existingRecords.map((r) => [r.id, r]));
    const serverIds = new Set(serverVideos.map((v) => v.id));
    const posters: Record<string, string> = {};

    for (const sv of serverVideos) {
      const prev = existingById.get(sv.id);
      if (prev?.posterDataUrl) {
        posters[sv.id] = prev.posterDataUrl;
      }
      await putRecord(db, {
        id: sv.id,
        meta: sv,
        blob: prev?.blob,
        arrayBuffer: prev?.arrayBuffer,
        mimeType: prev?.mimeType || sv.mimeType,
        posterDataUrl: prev?.posterDataUrl,
        uploadedLocally: prev?.uploadedLocally,
        cachedAt: prev?.cachedAt ?? Date.now(),
      });
    }

    const localIds = new Set<string>();
    const objectUrls: string[] = [];
    const merged: VideoItem[] = [...serverVideos];

    for (const rec of existingRecords) {
      if (serverIds.has(rec.id)) continue;
      const blob = extractRecordBlob(rec);
      if (!blob) continue;
      const objUrl = URL.createObjectURL(blob);
      objectUrls.push(objUrl);
      localIds.add(rec.id);
      if (rec.posterDataUrl) {
        posters[rec.id] = rec.posterDataUrl;
      }
      merged.push({
        ...rec.meta,
        videoUrl: objUrl,
      });
    }

    merged.sort((a, b) => b.createdAt - a.createdAt);
    return { videos: merged, localIds, objectUrls, posters };
  } finally {
    db.close();
  }
}

export async function loadCachedVideosOnly(): Promise<{
  videos: VideoItem[];
  localIds: Set<string>;
  objectUrls: string[];
  posters: Record<string, string>;
}> {
  const db = await openCacheDb();
  if (!db) {
    return { videos: [], localIds: new Set(), objectUrls: [], posters: {} };
  }

  try {
    const records = await getAllRecords(db);
    const localIds = new Set<string>();
    const objectUrls: string[] = [];
    const videos: VideoItem[] = [];
    const posters: Record<string, string> = {};

    for (const rec of records) {
      const blob = extractRecordBlob(rec);
      if (!blob) continue;
      const objUrl = URL.createObjectURL(blob);
      objectUrls.push(objUrl);
      localIds.add(rec.id);
      if (rec.posterDataUrl) {
        posters[rec.id] = rec.posterDataUrl;
      }
      videos.push({
        ...rec.meta,
        videoUrl: objUrl,
      });
    }

    videos.sort((a, b) => b.createdAt - a.createdAt);
    return { videos, localIds, objectUrls, posters };
  } finally {
    db.close();
  }
}

export async function loadLegacyLocalVideosOnly(): Promise<{
  videos: VideoItem[];
  objectUrls: string[];
  posters: Record<string, string>;
}> {
  const db = await openCacheDb();
  if (!db) {
    return { videos: [], objectUrls: [], posters: {} };
  }

  try {
    const records = await getAllRecords(db);
    const objectUrls: string[] = [];
    const videos: VideoItem[] = [];
    const posters: Record<string, string> = {};

    for (const rec of records) {
      if (rec.meta?.videoUrl?.startsWith('cloud://')) continue;
      const blob = extractRecordBlob(rec);
      if (!blob) continue;
      const objUrl = URL.createObjectURL(blob);
      objectUrls.push(objUrl);
      if (rec.posterDataUrl) {
        posters[rec.id] = rec.posterDataUrl;
      }
      videos.push({
        ...rec.meta,
        videoUrl: objUrl,
      });
    }

    videos.sort((a, b) => b.createdAt - a.createdAt);
    return { videos, objectUrls, posters };
  } finally {
    db.close();
  }
}

export async function removeVideoFromCache(id: string): Promise<void> {
  const db = await openCacheDb();
  if (!db) return;
  try {
    await withTimeout(
      new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      }),
      undefined
    );
  } finally {
    db.close();
  }
}
