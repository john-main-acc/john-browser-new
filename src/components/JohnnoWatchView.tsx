import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { UserPublic, VideoComment, VideoItem } from '../../shared/types';
import { apiFetch } from '../utils/api';
import { toJohnDate } from '../utils/johnCalendar';
import {
  cacheWatchedVideoFromUrl,
  getCachedBlob,
  getCachedBlobUrl,
  loadCachedVideosOnly,
  precacheVideosInBackground,
  removeVideoFromCache,
  savePosterToCache,
  saveVideoToCache,
  syncServerVideosWithCache,
} from '../utils/videoCache';
import { JohnIcon } from './Icons';

const MAX_UPLOAD_BYTES = 30 * 1024 * 1024;

function captureFrameFromVideoElement(videoEl: HTMLVideoElement): string | null {
  try {
    const w = videoEl.videoWidth;
    const h = videoEl.videoHeight;
    if (!w || !h) return null;
    const targetW = 360;
    const targetH = Math.max(90, Math.round((h / w) * targetW));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoEl, 0, 0, targetW, targetH);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    return null;
  }
}

function WatchVideoThumb({
  video,
  posterUrl,
  onPosterCaptured,
  onVideoError,
}: {
  video: VideoItem;
  posterUrl?: string;
  onPosterCaptured: (videoId: string, dataUrl: string) => void;
  onVideoError: (video: VideoItem) => void;
}) {
  const [frameReady, setFrameReady] = useState(Boolean(posterUrl));
  const [videoFailed, setVideoFailed] = useState(false);
  const seekAttemptedRef = useRef(false);

  useEffect(() => {
    setVideoFailed(false);
    seekAttemptedRef.current = false;
    setFrameReady(Boolean(posterUrl));
  }, [video.id, video.videoUrl, posterUrl]);

  const tryCaptureAndMarkReady = (v: HTMLVideoElement) => {
    if (v.videoWidth > 0 && v.videoHeight > 0) {
      setFrameReady(true);
      if (!posterUrl) {
        const captured = captureFrameFromVideoElement(v);
        if (captured) {
          onPosterCaptured(video.id, captured);
        }
      }
    }
  };

  return (
    <div className="watch-thumb">
      {!videoFailed && (
        <video
          key={`${video.id}:${video.videoUrl}`}
          preload="auto"
          muted
          playsInline
          poster={posterUrl}
          src={video.videoUrl}
          onLoadedData={(e) => {
            const v = e.currentTarget;
            if (
              !seekAttemptedRef.current &&
              v.currentTime < 0.05 &&
              Number.isFinite(v.duration) &&
              v.duration > 0.25
            ) {
              seekAttemptedRef.current = true;
              try {
                v.currentTime = Math.min(0.4, v.duration * 0.15);
                return;
              } catch {
                // fall through to capture current frame
              }
            }
            tryCaptureAndMarkReady(v);
          }}
          onSeeked={(e) => {
            tryCaptureAndMarkReady(e.currentTarget);
          }}
          onCanPlay={(e) => {
            if (!frameReady) {
              tryCaptureAndMarkReady(e.currentTarget);
            }
          }}
          onError={() => {
            setVideoFailed(true);
            onVideoError(video);
          }}
        />
      )}

      {posterUrl && (
        <img className="watch-thumb-poster" src={posterUrl} alt="" aria-hidden="true" />
      )}

      {!frameReady && !posterUrl && (
        <div className="watch-thumb-fallback" aria-hidden="true">
          <strong>{video.title}</strong>
          <span>{video.channelName}</span>
        </div>
      )}

      <span className="watch-thumb-play" aria-hidden="true">
        <JohnIcon name="play" size={20} filled />
      </span>
    </div>
  );
}

export function JohnnoWatchView({
  user,
  onOpenAuth,
  onToast,
}: {
  user: UserPublic | null;
  onOpenAuth: () => void;
  onToast: (msg: string) => void;
}) {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [localVideoIds, setLocalVideoIds] = useState<Set<string>>(() => new Set());
  const [posters, setPosters] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'subscriptions'>('all');

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [republishingId, setRepublishingId] = useState<string | null>(null);

  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [comments, setComments] = useState<VideoComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const [reportingVideo, setReportingVideo] = useState<VideoItem | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadSeqRef = useRef(0);
  const objectUrlsRef = useRef<string[]>([]);
  const fallbackInFlightRef = useRef<Set<string>>(new Set());

  const replaceObjectUrls = useCallback((nextUrls: string[]) => {
    const prev = objectUrlsRef.current;
    objectUrlsRef.current = nextUrls;
    for (const url of prev) {
      if (!nextUrls.includes(url)) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      for (const url of objectUrlsRef.current) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }
      objectUrlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!file) {
      setUploadPreviewUrl(null);
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    setUploadPreviewUrl(previewUrl);
    return () => {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {
        // ignore
      }
    };
  }, [file]);

  const activeVideo = activeVideoId ? videos.find((v) => v.id === activeVideoId) ?? null : null;

  const handlePosterCaptured = useCallback((videoId: string, dataUrl: string) => {
    setPosters((prev) => (prev[videoId] === dataUrl ? prev : { ...prev, [videoId]: dataUrl }));
    void savePosterToCache(videoId, dataUrl);
  }, []);

  const applyServerVideos = useCallback(
    async (serverVideos: VideoItem[]) => {
      const {
        videos: merged,
        localIds,
        objectUrls,
        posters: cachedPosters,
      } = await syncServerVideosWithCache(serverVideos);
      replaceObjectUrls(objectUrls);
      setLocalVideoIds(localIds);
      setPosters((prev) => ({ ...prev, ...cachedPosters }));
      setVideos(merged);
      setLoadError(null);
      if (serverVideos.length > 0) {
        void precacheVideosInBackground(serverVideos);
      }
    },
    [replaceObjectUrls]
  );

  const loadVideos = useCallback(
    async (allowRetry = true) => {
      const seq = ++loadSeqRef.current;
      try {
        const data = await apiFetch<{ videos: VideoItem[] }>('/api/videos');
        if (seq !== loadSeqRef.current) return;
        await applyServerVideos(Array.isArray(data.videos) ? data.videos : []);
      } catch (err) {
        if (seq !== loadSeqRef.current) return;
        if (allowRetry) {
          window.setTimeout(() => {
            if (seq === loadSeqRef.current) {
              void loadVideos(false);
            }
          }, 700);
          return;
        }
        const fallback = await loadCachedVideosOnly();
        if (seq !== loadSeqRef.current) return;
        replaceObjectUrls(fallback.objectUrls);
        setLocalVideoIds(fallback.localIds);
        setPosters((prev) => ({ ...prev, ...fallback.posters }));
        setVideos(fallback.videos);
        const msg = (err as Error).message || 'could not load johnnowatch videos.';
        setLoadError(msg);
        onToast(msg);
      } finally {
        if (seq === loadSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [applyServerVideos, onToast, replaceObjectUrls]
  );

  useEffect(() => {
    if (!user && feedFilter === 'subscriptions') {
      setFeedFilter('all');
    }
    void loadVideos(true);
  }, [user?.id, loadVideos]);

  // Ensure the currently watched video is cached locally so it survives refreshes & server resets
  useEffect(() => {
    if (!activeVideo) return;
    if (!activeVideo.videoUrl.startsWith('blob:')) {
      void cacheWatchedVideoFromUrl(activeVideo);
    }
  }, [activeVideo?.id, activeVideo?.videoUrl]);

  useEffect(() => {
    if (!activeVideoId) {
      setComments([]);
      setCommentBody('');
      return;
    }
    if (localVideoIds.has(activeVideoId)) {
      setComments([]);
      setCommentsLoading(false);
      return;
    }
    let cancelled = false;
    setCommentsLoading(true);
    apiFetch<{ comments: VideoComment[] }>(`/api/videos/${activeVideoId}/comments`)
      .then((data) => {
        if (!cancelled) setComments(data.comments);
      })
      .catch((err) => {
        if (!cancelled) onToast((err as Error).message);
      })
      .finally(() => {
        if (!cancelled) setCommentsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeVideoId, localVideoIds, onToast]);

  useEffect(() => {
    if (!activeVideoId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !reportingVideo && !showUploadModal) {
        setActiveVideoId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeVideoId, reportingVideo, showUploadModal]);

  const handleVideoElementError = useCallback(async (vid: VideoItem) => {
    if (vid.videoUrl.startsWith('blob:')) return;
    if (fallbackInFlightRef.current.has(vid.id)) return;
    fallbackInFlightRef.current.add(vid.id);
    try {
      const fallbackUrl = await getCachedBlobUrl(vid.id);
      if (!fallbackUrl) return;
      objectUrlsRef.current = [...objectUrlsRef.current, fallbackUrl];
      setVideos((prev) =>
        prev.map((item) => (item.id === vid.id ? { ...item, videoUrl: fallbackUrl } : item))
      );
    } finally {
      fallbackInFlightRef.current.delete(vid.id);
    }
  }, []);

  const goWatchHome = () => {
    setActiveVideoId(null);
    setFeedFilter('all');
    setSearch('');
    setShowUploadModal(false);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!file) {
      onToast('select a video file first.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      onToast('video file must be 30mb or smaller.');
      return;
    }
    if (!title.trim()) {
      onToast('enter a video title.');
      return;
    }

    setUploading(true);
    try {
      const normalizedTitle = title.trim().toLowerCase();
      const previewEl = document.getElementById('johnnowatchUploadPreview') as HTMLVideoElement | null;
      const capturedPoster =
        previewEl && previewEl.videoWidth > 0 ? captureFrameFromVideoElement(previewEl) || undefined : undefined;

      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('video', file);
      const data = await apiFetch<{ videos: VideoItem[] }>('/api/videos', {
        method: 'POST',
        body: fd,
      });
      const uploadedItem =
        data.videos.find(
          (v) => v.authorId === user.id && v.title === normalizedTitle
        ) || data.videos[0];
      if (uploadedItem) {
        await saveVideoToCache(uploadedItem, file, true, capturedPoster);
      }
      await applyServerVideos(data.videos);
      setTitle('');
      setDescription('');
      setFile(null);
      setShowUploadModal(false);
      const inputEl = document.getElementById('johnnowatchFileInput') as HTMLInputElement | null;
      if (inputEl) inputEl.value = '';
      onToast(`uploaded to channel ${user.username}`);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleRepublish = async (vid: VideoItem) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    setRepublishingId(vid.id);
    try {
      const blob = await getCachedBlob(vid.id);
      if (!blob) {
        onToast('local video copy is unavailable.');
        return;
      }
      const ext =
        vid.mimeType === 'video/webm'
          ? 'webm'
          : vid.mimeType === 'video/ogg'
            ? 'ogv'
            : vid.mimeType === 'video/quicktime'
              ? 'mov'
              : 'mp4';
      const fileForUpload = new File([blob], `${vid.id}.${ext}`, {
        type: vid.mimeType || blob.type || 'video/mp4',
      });
      const fd = new FormData();
      fd.append('title', vid.title);
      fd.append('description', vid.description || '');
      fd.append('video', fileForUpload);
      const data = await apiFetch<{ videos: VideoItem[] }>('/api/videos', {
        method: 'POST',
        body: fd,
      });
      const existingPoster = posters[vid.id];
      await removeVideoFromCache(vid.id);
      const created =
        data.videos.find((v) => v.authorId === user.id && v.title === vid.title) || data.videos[0];
      if (created) {
        await saveVideoToCache(created, blob, true, existingPoster);
        if (activeVideoId === vid.id) {
          setActiveVideoId(created.id);
        }
      }
      await applyServerVideos(data.videos);
      onToast(`re-published "${vid.title}"`);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setRepublishingId(null);
    }
  };

  const handleLike = async (vid: VideoItem) => {
    if (localVideoIds.has(vid.id)) {
      onToast('re-publish this cached video to like it on the server.');
      return;
    }
    if (!user) {
      onOpenAuth();
      return;
    }
    try {
      const data = await apiFetch<{ videos: VideoItem[] }>(`/api/videos/${vid.id}/like`, {
        method: 'POST',
      });
      await applyServerVideos(data.videos);
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleSubscribe = async (vid: VideoItem) => {
    if (localVideoIds.has(vid.id)) {
      onToast('re-publish this cached video to subscribe on the server.');
      return;
    }
    if (!user) {
      onOpenAuth();
      return;
    }
    if (user.id === vid.authorId) return;
    try {
      const data = await apiFetch<{ subscribed: boolean; videos: VideoItem[] }>(
        `/api/channels/${vid.authorId}/subscribe`,
        { method: 'POST' }
      );
      await applyServerVideos(data.videos);
      onToast(
        data.subscribed
          ? `subscribed to ${vid.channelName}`
          : `unsubscribed from ${vid.channelName}`
      );
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVideo) return;
    if (localVideoIds.has(activeVideo.id)) {
      onToast('re-publish this cached video to post comments.');
      return;
    }
    if (!user) {
      onOpenAuth();
      return;
    }
    const clean = commentBody.trim();
    if (!clean) {
      onToast('write a comment first.');
      return;
    }
    setPostingComment(true);
    try {
      const data = await apiFetch<{ comments: VideoComment[]; videos: VideoItem[] }>(
        `/api/videos/${activeVideo.id}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ body: clean }),
        }
      );
      setComments(data.comments);
      await applyServerVideos(data.videos);
      setCommentBody('');
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setPostingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!activeVideo) return;
    try {
      const data = await apiFetch<{ comments: VideoComment[]; videos: VideoItem[] }>(
        `/api/videos/${activeVideo.id}/comments/${commentId}`,
        { method: 'DELETE' }
      );
      setComments(data.comments);
      await applyServerVideos(data.videos);
      onToast('comment removed');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleDelete = async (vid: VideoItem) => {
    if (localVideoIds.has(vid.id)) {
      await removeVideoFromCache(vid.id);
      setVideos((prev) => prev.filter((item) => item.id !== vid.id));
      setLocalVideoIds((prev) => {
        const next = new Set(prev);
        next.delete(vid.id);
        return next;
      });
      if (activeVideoId === vid.id) {
        setActiveVideoId(null);
      }
      onToast('video removed');
      return;
    }
    try {
      const data = await apiFetch<{ videos: VideoItem[] }>(`/api/videos/${vid.id}`, {
        method: 'DELETE',
      });
      await removeVideoFromCache(vid.id);
      await applyServerVideos(data.videos);
      if (activeVideoId === vid.id) {
        setActiveVideoId(null);
      }
      onToast('video removed');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingVideo) return;
    if (localVideoIds.has(reportingVideo.id)) {
      onToast('cached offline videos cannot be reported.');
      return;
    }
    if (!reportReason.trim()) {
      onToast('enter a reason for reporting.');
      return;
    }
    try {
      await apiFetch(`/api/videos/${reportingVideo.id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: reportReason.trim() }),
      });
      setReportingVideo(null);
      setReportReason('');
      onToast('report sent to main john');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const q = search.trim().toLowerCase();
  const subscribedCount = videos.filter((v) => v.viewerSubscribed).length;
  const visible = videos.filter((v) => {
    if (feedFilter === 'subscriptions' && !v.viewerSubscribed) return false;
    if (!q) return true;
    return (
      v.title.toLowerCase().includes(q) ||
      v.channelName.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q)
    );
  });

  const renderLogo = (onClick: () => void) => (
    <button
      type="button"
      className="watch-logo-btn"
      onClick={onClick}
      aria-label="johnnowatch home"
      title="go to johnnowatch home"
    >
      <span className="watch-logo-badge">
        <JohnIcon name="play" size={14} filled />
      </span>
      <span className="watch-logo-wordmark">
        <strong>johnno</strong>
        <span>watch</span>
      </span>
    </button>
  );

  return (
    <section className="page-wrap watch-page">
      <header className="watch-topbar">
        {renderLogo(goWatchHome)}

        <div className="watch-search-wrap">
          <JohnIcon name="search" size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="search videos or channels..."
            aria-label="search johnnowatch videos"
          />
          {search && (
            <button
              type="button"
              className="watch-search-clear"
              onClick={() => setSearch('')}
              aria-label="clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="watch-topbar-actions">
          <div className="watch-filter-group" role="tablist" aria-label="video feeds">
            <button
              type="button"
              role="tab"
              aria-selected={feedFilter === 'all'}
              className={`watch-filter-btn ${feedFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setFeedFilter('all')}
            >
              all ({videos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={feedFilter === 'subscriptions'}
              className={`watch-filter-btn ${feedFilter === 'subscriptions' ? 'is-active' : ''}`}
              onClick={() => {
                if (!user) {
                  onOpenAuth();
                  return;
                }
                setFeedFilter('subscriptions');
              }}
            >
              subscriptions ({subscribedCount})
            </button>
          </div>

          <button
            type="button"
            className="primary-button watch-upload-btn"
            onClick={() => setShowUploadModal(true)}
          >
            <JohnIcon name="plus" size={16} />
            <span>upload video</span>
          </button>
        </div>
      </header>

      {loadError && !loading && (
        <div
          className="no-result"
          style={{
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span>could not reach johnnowatch server ({loadError}).</span>
          <button type="button" className="secondary-button" onClick={() => void loadVideos(true)}>
            retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="no-result">loading videos...</div>
      ) : visible.length === 0 ? (
        <div className="no-result">
          {feedFilter === 'subscriptions'
            ? 'no videos from your subscriptions yet. subscribe to a channel from any video.'
            : 'no videos match right now. click upload video to publish the first one.'}
        </div>
      ) : (
        <div className="watch-grid">
          {visible.map((vid) => {
            const isLocalOnly = localVideoIds.has(vid.id);
            return (
              <article
                key={vid.id}
                className="watch-card"
                onClick={() => setActiveVideoId(vid.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveVideoId(vid.id);
                  }
                }}
              >
                <WatchVideoThumb
                  video={vid}
                  posterUrl={posters[vid.id]}
                  onPosterCaptured={handlePosterCaptured}
                  onVideoError={(target) => void handleVideoElementError(target)}
                />

                <div className="watch-card-body">
                  <div className="watch-card-channel-row">
                    <span className="watch-channel-name">
                      {vid.channelName}
                      <small className="mono-num"> · {vid.subscriberCount} subs</small>
                    </span>
                    <span className="mono-num watch-card-date">
                      {toJohnDate(new Date(vid.createdAt)).formatted}
                    </span>
                  </div>

                  <h3 className="watch-card-title">{vid.title}</h3>
                  {vid.description && <p className="watch-card-desc">{vid.description}</p>}

                  <div
                    className="watch-card-actions"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className={`secondary-button watch-icon-btn ${vid.viewerLiked ? 'active-lime' : ''}`}
                      onClick={() => void handleLike(vid)}
                    >
                      <JohnIcon name="thumbsUp" size={14} filled={vid.viewerLiked} />
                      <span>{vid.likesCount}</span>
                    </button>

                    <button
                      type="button"
                      className="secondary-button watch-icon-btn"
                      onClick={() => setActiveVideoId(vid.id)}
                    >
                      <JohnIcon name="comment" size={14} />
                      <span>{vid.commentsCount}</span>
                    </button>

                    {isLocalOnly && user && (
                      <button
                        type="button"
                        className="secondary-button watch-sub-btn"
                        disabled={republishingId === vid.id}
                        onClick={() => void handleRepublish(vid)}
                      >
                        {republishingId === vid.id ? 'syncing...' : 're-publish'}
                      </button>
                    )}

                    {!isLocalOnly && (!user || user.id !== vid.authorId) && (
                      <button
                        type="button"
                        className={`secondary-button watch-sub-btn ${vid.viewerSubscribed ? 'is-subscribed' : ''}`}
                        onClick={() => void handleSubscribe(vid)}
                      >
                        {vid.viewerSubscribed ? 'subscribed' : 'subscribe'}
                      </button>
                    )}

                    {(isLocalOnly || (user && (user.id === vid.authorId || user.role === 'admin'))) && (
                      <button
                        type="button"
                        className="danger-button watch-card-remove"
                        onClick={() => void handleDelete(vid)}
                      >
                        remove
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeVideo && (
        <div className="watch-fullscreen" role="dialog" aria-modal="true" aria-label={activeVideo.title}>
          <div className="watch-fs-header">
            {renderLogo(goWatchHome)}

            <div className="watch-fs-header-actions">
              <button
                type="button"
                className="primary-button watch-upload-btn"
                onClick={() => setShowUploadModal(true)}
              >
                <JohnIcon name="plus" size={15} />
                <span>upload video</span>
              </button>
              <button
                type="button"
                className="watch-fs-close"
                onClick={() => setActiveVideoId(null)}
                aria-label="exit full screen"
              >
                <JohnIcon name="close" size={18} />
                <span>back</span>
              </button>
            </div>
          </div>

          <div className="watch-fs-body">
            <div className="watch-fs-stage">
              <div className="watch-fs-player-wrap">
                <video
                  key={`${activeVideo.id}:${activeVideo.videoUrl}`}
                  controls
                  autoPlay
                  playsInline
                  poster={posters[activeVideo.id]}
                  src={activeVideo.videoUrl}
                  onError={() => void handleVideoElementError(activeVideo)}
                  className="watch-fs-video"
                />
              </div>

              <div className="watch-fs-meta">
                <div className="watch-fs-title-row">
                  <h1>{activeVideo.title}</h1>
                  <span className="mono-num watch-fs-date">
                    {toJohnDate(new Date(activeVideo.createdAt)).formatted}
                  </span>
                </div>

                <div className="watch-fs-controls-row">
                  <div className="watch-fs-channel">
                    <span className="watch-fs-avatar" aria-hidden="true">
                      {activeVideo.channelName.slice(0, 1)}
                    </span>
                    <div>
                      <strong>{activeVideo.channelName}</strong>
                      <small className="mono-num">
                        {activeVideo.subscriberCount}{' '}
                        {activeVideo.subscriberCount === 1 ? 'subscriber' : 'subscribers'}
                      </small>
                    </div>
                    {localVideoIds.has(activeVideo.id) ? (
                      user ? (
                        <button
                          type="button"
                          className="watch-fs-sub-btn"
                          disabled={republishingId === activeVideo.id}
                          onClick={() => void handleRepublish(activeVideo)}
                        >
                          {republishingId === activeVideo.id ? 'syncing...' : 're-publish'}
                        </button>
                      ) : (
                        <span className="watch-own-badge">saved in browser</span>
                      )
                    ) : user && user.id === activeVideo.authorId ? (
                      <span className="watch-own-badge">your channel</span>
                    ) : (
                      <button
                        type="button"
                        className={`watch-fs-sub-btn ${activeVideo.viewerSubscribed ? 'is-subscribed' : ''}`}
                        onClick={() => void handleSubscribe(activeVideo)}
                      >
                        {activeVideo.viewerSubscribed ? 'subscribed' : 'subscribe'}
                      </button>
                    )}
                  </div>

                  <div className="watch-fs-like-actions">
                    <button
                      type="button"
                      className={`watch-fs-like-btn ${activeVideo.viewerLiked ? 'is-liked' : ''}`}
                      onClick={() => void handleLike(activeVideo)}
                    >
                      <JohnIcon name="thumbsUp" size={16} filled={activeVideo.viewerLiked} />
                      <span>
                        {activeVideo.viewerLiked ? 'liked' : 'like'} ({activeVideo.likesCount})
                      </span>
                    </button>

                    {(localVideoIds.has(activeVideo.id) ||
                      (user && (user.id === activeVideo.authorId || user.role === 'admin'))) && (
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => void handleDelete(activeVideo)}
                      >
                        remove
                      </button>
                    )}

                    {!localVideoIds.has(activeVideo.id) && user && user.id !== activeVideo.authorId && (
                      <button
                        type="button"
                        className="watch-fs-ghost-btn"
                        onClick={() => setReportingVideo(activeVideo)}
                      >
                        <JohnIcon name="flag" size={14} />
                        <span>report</span>
                      </button>
                    )}
                  </div>
                </div>

                {activeVideo.description && (
                  <p className="watch-fs-description">{activeVideo.description}</p>
                )}
              </div>
            </div>

            <aside className="watch-fs-comments">
              <div className="watch-fs-comments-head">
                <JohnIcon name="comment" size={16} />
                <h2>comments ({activeVideo.commentsCount})</h2>
              </div>

              {localVideoIds.has(activeVideo.id) ? (
                <div className="watch-comment-signin">
                  <p>
                    this video is preserved in your browser cache after a server reset.
                    {user ? ' click re-publish to restore comments and likes.' : ' sign in and click re-publish to restore comments and likes.'}
                  </p>
                  {!user && (
                    <button type="button" className="primary-button" onClick={onOpenAuth}>
                      sign in
                    </button>
                  )}
                </div>
              ) : !user ? (
                <div className="watch-comment-signin">
                  <p>sign in to post a comment on this video.</p>
                  <button type="button" className="primary-button" onClick={onOpenAuth}>
                    sign in
                  </button>
                </div>
              ) : user.banned ? (
                <div className="watch-comment-signin">
                  <p style={{ color: '#f3a198' }}>
                    this account is banned and cannot post comments.
                  </p>
                </div>
              ) : (
                <form className="watch-comment-form" onSubmit={handlePostComment}>
                  <textarea
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder={`comment as ${user.username}...`}
                    rows={2}
                    maxLength={1000}
                  />
                  <div className="watch-comment-form-foot">
                    <span className="mono-num">{commentBody.length}/1000</span>
                    <button type="submit" className="primary-button" disabled={postingComment}>
                      {postingComment ? 'posting...' : 'comment'}
                    </button>
                  </div>
                </form>
              )}

              <div className="watch-comment-list">
                {commentsLoading ? (
                  <p className="watch-comment-empty">loading comments...</p>
                ) : comments.length === 0 ? (
                  <p className="watch-comment-empty">no comments yet. start the discussion.</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="watch-comment-item">
                      <div className="watch-comment-item-head">
                        <strong>{c.authorUsername}</strong>
                        <span className="mono-num">
                          {toJohnDate(new Date(c.createdAt)).formatted}
                        </span>
                        {user && (user.id === c.authorId || user.role === 'admin') && (
                          <button
                            type="button"
                            className="watch-comment-del"
                            onClick={() => void handleDeleteComment(c.id)}
                            aria-label="delete comment"
                            title="delete comment"
                          >
                            <JohnIcon name="trash" size={13} />
                          </button>
                        )}
                      </div>
                      <p>{c.body}</p>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUploadModal(false);
          }}
        >
          <div className="modal watch-modal">
            <button
              type="button"
              className="close-modal"
              onClick={() => setShowUploadModal(false)}
              aria-label="close"
            >
              ×
            </button>
            <p className="eyebrow">johnnowatch studio</p>
            <h2>upload video</h2>

            {!user ? (
              <div>
                <p>
                  sign in to upload a video. your channel name registers automatically as your username.
                </p>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setShowUploadModal(false)}
                  >
                    cancel
                  </button>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      setShowUploadModal(false);
                      onOpenAuth();
                    }}
                  >
                    sign in to upload
                  </button>
                </div>
              </div>
            ) : user.banned ? (
              <div>
                <p style={{ color: '#f3a198' }}>
                  this account is banned and cannot upload videos.
                </p>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setShowUploadModal(false)}
                  >
                    close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpload}>
                <p style={{ marginBottom: 12 }}>
                  publishing to channel <strong>{user.username}</strong>
                </p>
                <div className="field">
                  <label className="field-label" htmlFor="johnnowatchTitle">
                    video title
                  </label>
                  <input
                    id="johnnowatchTitle"
                    className="tool-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="enter a title..."
                    maxLength={140}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="johnnowatchDesc">
                    description
                  </label>
                  <textarea
                    id="johnnowatchDesc"
                    className="tool-textarea"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="optional short description..."
                    maxLength={500}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="johnnowatchFileInput">
                    video file (mp4, webm, ogg, mov, max 30mb)
                  </label>
                  <input
                    id="johnnowatchFileInput"
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime,.m4v"
                    onChange={(e) => {
                      const picked = e.target.files?.[0] ?? null;
                      if (picked && picked.size > MAX_UPLOAD_BYTES) {
                        onToast('video file must be 30mb or smaller.');
                        e.target.value = '';
                        setFile(null);
                        return;
                      }
                      setFile(picked);
                    }}
                    style={{ fontSize: 13 }}
                  />
                  {uploadPreviewUrl && (
                    <div className="watch-upload-preview">
                      <video
                        id="johnnowatchUploadPreview"
                        src={uploadPreviewUrl}
                        controls
                        muted
                        playsInline
                      />
                    </div>
                  )}
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setShowUploadModal(false)}
                  >
                    cancel
                  </button>
                  <button type="submit" className="primary-button" disabled={uploading}>
                    {uploading ? 'uploading...' : `publish as ${user.username}`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {reportingVideo && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReportingVideo(null);
          }}
        >
          <div className="modal watch-modal">
            <button
              type="button"
              className="close-modal"
              onClick={() => setReportingVideo(null)}
              aria-label="close"
            >
              ×
            </button>
            <p className="eyebrow">johnnowatch safety</p>
            <h2>report video</h2>
            <p>
              reporting "{reportingVideo.title}" by {reportingVideo.channelName} to main john.
            </p>
            <form onSubmit={handleReportSubmit}>
              <div className="field">
                <label className="field-label" htmlFor="videoReportReason">
                  reason
                </label>
                <textarea
                  id="videoReportReason"
                  className="tool-textarea"
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="describe the issue..."
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setReportingVideo(null)}
                >
                  cancel
                </button>
                <button type="submit" className="danger-button">
                  submit report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
