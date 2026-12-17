import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UserPublic, VideoComment, VideoItem } from '../../shared/types';
import {
  auth,
  getFriendlyFirestoreError,
  isCloudAdmin,
  signInWithGoogle,
  signOutCloud,
} from '../firebase';
import {
  MAX_CLOUD_VIDEO_BYTES,
  MAX_COMMENT_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_REPORT_REASON_LENGTH,
  MAX_TITLE_LENGTH,
  addCloudVideoComment,
  deleteCloudVideo,
  deleteCloudVideoComment,
  derivePublicDisplayName,
  fetchChannelsMap,
  fetchUserWatchInteractions,
  loadCloudVideoBlobUrl,
  reportCloudVideo,
  resolveVideoMimeType,
  subscribeToCloudVideos,
  subscribeToVideoComments,
  toggleCloudChannelSubscription,
  toggleCloudVideoLike,
  updateCloudVideoPoster,
  uploadVideoToCloud,
  type CloudChannelInfo,
  type CloudVideoRecord,
} from '../utils/cloudVideos';
import { toJohnDate } from '../utils/johnCalendar';
import {
  getCachedBlob,
  loadLegacyLocalVideosOnly,
  removeVideoFromCache,
  savePosterToCache,
} from '../utils/videoCache';
import { JohnIcon } from './Icons';

interface UnifiedVideoItem extends VideoItem {
  ownerUid: string;
  channelKey: string;
  posterDataUrl: string;
  isLegacyLocal: boolean;
  cloudRecord?: CloudVideoRecord;
}

function captureCompactFrameFromVideo(videoEl: HTMLVideoElement): string | null {
  try {
    const w = videoEl.videoWidth;
    const h = videoEl.videoHeight;
    if (!w || !h) return null;
    const targetW = 320;
    const targetH = Math.max(90, Math.round((h / w) * targetW));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoEl, 0, 0, targetW, targetH);
    for (const quality of [0.68, 0.52, 0.38]) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= 60_000) return dataUrl;
    }
    return null;
  } catch {
    return null;
  }
}

function WatchVideoThumb({
  video,
  posterUrl,
}: {
  video: UnifiedVideoItem;
  posterUrl?: string;
}) {
  const effectivePoster = posterUrl || video.posterDataUrl;
  return (
    <div className="watch-thumb">
      {effectivePoster ? (
        <img className="watch-thumb-poster" src={effectivePoster} alt="" aria-hidden="true" />
      ) : (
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
  const [authReady, setAuthReady] = useState(false);
  const [cloudUser, setCloudUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [signingInCloud, setSigningInCloud] = useState(false);

  const [cloudVideos, setCloudVideos] = useState<CloudVideoRecord[]>([]);
  const [channelsMap, setChannelsMap] = useState<Record<string, CloudChannelInfo>>({});
  const [likedVideoIds, setLikedVideoIds] = useState<Set<string>>(() => new Set());
  const [subscribedChannelKeys, setSubscribedChannelKeys] = useState<Set<string>>(() => new Set());

  const [legacyLocalVideos, setLegacyLocalVideos] = useState<VideoItem[]>([]);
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
  const [uploadProgress, setUploadProgress] = useState(0);
  const [syncingLegacyId, setSyncingLegacyId] = useState<string | null>(null);

  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [activePlaybackUrl, setActivePlaybackUrl] = useState<string | null>(null);
  const [playerLoading, setPlayerLoading] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [playerRetryKey, setPlayerRetryKey] = useState(0);

  const [comments, setComments] = useState<VideoComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const [reportingVideo, setReportingVideo] = useState<UnifiedVideoItem | null>(null);
  const [reportReason, setReportReason] = useState('');

  const legacyObjectUrlsRef = useRef<string[]>([]);
  const activeBlobUrlRef = useRef<string | null>(null);

  // Track Firebase Auth readiness & current Google cloud user
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setCloudUser(fbUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load any legacy pre-cloud browser-cached videos once so user can migrate them to cloud
  useEffect(() => {
    let cancelled = false;
    loadLegacyLocalVideosOnly()
      .then((res) => {
        if (cancelled) {
          for (const url of res.objectUrls) {
            try {
              URL.revokeObjectURL(url);
            } catch {
              // ignore
            }
          }
          return;
        }
        legacyObjectUrlsRef.current = res.objectUrls;
        setLegacyLocalVideos(res.videos);
        setPosters((prev) => ({ ...res.posters, ...prev }));
      })
      .catch(() => {
        // ignore IndexedDB errors
      });
    return () => {
      cancelled = true;
      for (const url of legacyObjectUrlsRef.current) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }
      legacyObjectUrlsRef.current = [];
    };
  }, []);

  // Subscribe live to all published cloud videos across all browsers & accounts
  useEffect(() => {
    if (!authReady) return;
    setLoading(true);
    const unsub = subscribeToCloudVideos(
      (items) => {
        setCloudVideos(items);
        setLoadError(null);
        setLoading(false);
      },
      (err) => {
        const msg = getFriendlyFirestoreError(err, 'could not load cloud videos.');
        setLoadError(msg);
        setLoading(false);
        onToast(msg);
      }
    );
    return unsub;
  }, [authReady, onToast]);

  // Fetch public channel subscriber counts once on load and whenever cloud video list grows
  const cloudChannelKeysSignature = useMemo(() => {
    const keys = Array.from(new Set(cloudVideos.map((v) => v.channelKey).filter(Boolean))).sort();
    return keys.join(',');
  }, [cloudVideos]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    fetchChannelsMap()
      .then((map) => {
        if (!cancelled) setChannelsMap(map);
      })
      .catch(() => {
        // ignore non-fatal channel count refresh errors
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, cloudChannelKeysSignature]);

  // Fetch current cloud user's likes & subscriptions
  const cloudUid = cloudUser?.uid ?? null;
  useEffect(() => {
    if (!authReady) return;
    if (!cloudUid) {
      setLikedVideoIds(new Set());
      setSubscribedChannelKeys(new Set());
      if (feedFilter === 'subscriptions') {
        setFeedFilter('all');
      }
      return;
    }
    let cancelled = false;
    fetchUserWatchInteractions(cloudUid)
      .then((res) => {
        if (!cancelled) {
          setLikedVideoIds(res.likedVideoIds);
          setSubscribedChannelKeys(res.subscribedChannelKeys);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          onToast(getFriendlyFirestoreError(err, 'could not load your likes and subscriptions.'));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, cloudUid, onToast]);

  // Upload file preview URL cleanup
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

  // Merge cloud videos + any legacy browser-only videos
  const videos: UnifiedVideoItem[] = useMemo(() => {
    const cloudIds = new Set(cloudVideos.map((v) => v.id));
    const unifiedCloud: UnifiedVideoItem[] = cloudVideos.map((cv) => {
      const ch = channelsMap[cv.channelKey];
      return {
        id: cv.id,
        authorId: cv.ownerUid,
        ownerUid: cv.ownerUid,
        channelKey: cv.channelKey,
        channelName: ch?.channelName || cv.channelName,
        title: cv.title,
        description: cv.description,
        videoUrl: `cloud://${cv.id}`,
        mimeType: cv.mimeType,
        likesCount: cv.likesCount,
        viewerLiked: likedVideoIds.has(cv.id),
        commentsCount: cv.commentsCount,
        subscriberCount: ch?.subscriberCount ?? 0,
        viewerSubscribed: subscribedChannelKeys.has(cv.channelKey),
        createdAt: cv.createdAt,
        posterDataUrl: cv.posterDataUrl || posters[cv.id] || '',
        isLegacyLocal: false,
        cloudRecord: cv,
      };
    });

    const unifiedLegacy: UnifiedVideoItem[] = legacyLocalVideos
      .filter((lv) => !cloudIds.has(lv.id))
      .map((lv) => ({
        ...lv,
        ownerUid: lv.authorId,
        channelKey: '',
        posterDataUrl: posters[lv.id] || '',
        isLegacyLocal: true,
      }));

    return [...unifiedCloud, ...unifiedLegacy].sort((a, b) => b.createdAt - a.createdAt);
  }, [cloudVideos, channelsMap, likedVideoIds, subscribedChannelKeys, legacyLocalVideos, posters]);

  const activeVideo = useMemo(
    () => (activeVideoId ? videos.find((v) => v.id === activeVideoId) ?? null : null),
    [activeVideoId, videos]
  );

  // Assemble cloud video chunks (or use IndexedDB cache) when a video is opened
  useEffect(() => {
    if (activeBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      } catch {
        // ignore
      }
      activeBlobUrlRef.current = null;
    }

    if (!activeVideo) {
      setActivePlaybackUrl(null);
      setPlayerLoading(false);
      setPlayerError(null);
      return;
    }

    if (activeVideo.isLegacyLocal) {
      setActivePlaybackUrl(activeVideo.videoUrl);
      setPlayerLoading(false);
      setPlayerError(null);
      return;
    }

    const record = activeVideo.cloudRecord;
    if (!record) return;

    let cancelled = false;
    setActivePlaybackUrl(null);
    setPlayerLoading(true);
    setPlayerError(null);

    loadCloudVideoBlobUrl(record)
      .then((blobUrl) => {
        if (cancelled) {
          try {
            URL.revokeObjectURL(blobUrl);
          } catch {
            // ignore
          }
          return;
        }
        activeBlobUrlRef.current = blobUrl;
        setActivePlaybackUrl(blobUrl);
        setPlayerLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setPlayerLoading(false);
          setPlayerError(getFriendlyFirestoreError(err, 'could not load cloud video.'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeVideo?.id, activeVideo?.isLegacyLocal, playerRetryKey]);

  // Revoke active playback URL on unmount
  useEffect(() => {
    return () => {
      if (activeBlobUrlRef.current) {
        try {
          URL.revokeObjectURL(activeBlobUrlRef.current);
        } catch {
          // ignore
        }
        activeBlobUrlRef.current = null;
      }
    };
  }, []);

  // Subscribe live to comments for the active cloud video
  useEffect(() => {
    if (!activeVideo || activeVideo.isLegacyLocal) {
      setComments([]);
      setCommentBody('');
      setCommentsLoading(false);
      return;
    }

    setCommentsLoading(true);
    const unsub = subscribeToVideoComments(
      activeVideo.id,
      (list) => {
        setComments(list);
        setCommentsLoading(false);
      },
      (err) => {
        setCommentsLoading(false);
        onToast(getFriendlyFirestoreError(err, 'could not load comments.'));
      }
    );
    return unsub;
  }, [activeVideo?.id, activeVideo?.isLegacyLocal, onToast]);

  // Escape key closes fullscreen player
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

  const handleCloudSignIn = useCallback(async (): Promise<FirebaseUser | null> => {
    if (signingInCloud) return null;
    setSigningInCloud(true);
    try {
      const fbUser = await signInWithGoogle();
      setCloudUser(fbUser);
      const display = derivePublicDisplayName(user?.username, fbUser);
      onToast(`cloud sync connected as ${display}`);
      return fbUser;
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not sign in with Google.'));
      return null;
    } finally {
      setSigningInCloud(false);
    }
  }, [signingInCloud, user?.username, onToast]);

  const handleCloudSignOut = async () => {
    try {
      await signOutCloud();
      onToast('disconnected cloud account');
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not disconnect cloud account.'));
    }
  };

  const ensureCloudAuth = useCallback(async (): Promise<FirebaseUser | null> => {
    if (cloudUser) return cloudUser;
    return handleCloudSignIn();
  }, [cloudUser, handleCloudSignIn]);

  const goWatchHome = () => {
    setActiveVideoId(null);
    setFeedFilter('all');
    setSearch('');
    setShowUploadModal(false);
  };

  const canManageVideo = useCallback(
    (vid: UnifiedVideoItem): boolean => {
      if (vid.isLegacyLocal) return true;
      if (!cloudUser) return false;
      return cloudUser.uid === vid.ownerUid || isCloudAdmin(cloudUser);
    },
    [cloudUser]
  );

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.banned) {
      onToast('this account is banned and cannot upload videos.');
      return;
    }
    const fbUser = await ensureCloudAuth();
    if (!fbUser) return;

    if (!file) {
      onToast('select a video file first.');
      return;
    }
    if (!resolveVideoMimeType(file)) {
      onToast('unsupported video format. use mp4, webm, ogg, or mov.');
      return;
    }
    if (file.size > MAX_CLOUD_VIDEO_BYTES) {
      onToast('cloud videos must be 15mb or smaller.');
      return;
    }
    if (!title.trim()) {
      onToast('enter a video title.');
      return;
    }

    setUploading(true);
    setUploadProgress(1);
    try {
      const previewEl = document.getElementById('johnnowatchUploadPreview') as HTMLVideoElement | null;
      const capturedPoster =
        previewEl && previewEl.videoWidth > 0
          ? captureCompactFrameFromVideo(previewEl) || undefined
          : undefined;

      const channelName = derivePublicDisplayName(user?.username, fbUser);
      await uploadVideoToCloud({
        file,
        title: title.trim(),
        description: description.trim(),
        posterDataUrl: capturedPoster,
        preferredChannelName: channelName,
        fbUser,
        onProgress: setUploadProgress,
      });

      setTitle('');
      setDescription('');
      setFile(null);
      setUploadProgress(0);
      setShowUploadModal(false);
      const inputEl = document.getElementById('johnnowatchFileInput') as HTMLInputElement | null;
      if (inputEl) inputEl.value = '';
      onToast(`uploaded to cloud channel ${channelName}`);
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not upload video to cloud.'));
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSyncLegacyToCloud = async (vid: UnifiedVideoItem) => {
    if (user?.banned) {
      onToast('this account is banned and cannot upload videos.');
      return;
    }
    const fbUser = await ensureCloudAuth();
    if (!fbUser) return;

    setSyncingLegacyId(vid.id);
    try {
      const blob = await getCachedBlob(vid.id);
      if (!blob) {
        onToast('local video copy is unavailable.');
        return;
      }
      if (blob.size > MAX_CLOUD_VIDEO_BYTES) {
        onToast('this local video is larger than the 15mb cloud limit.');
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
      const newVideoId = await uploadVideoToCloud({
        file: fileForUpload,
        title: vid.title,
        description: vid.description || '',
        posterDataUrl: vid.posterDataUrl || posters[vid.id],
        preferredChannelName: derivePublicDisplayName(user?.username || vid.channelName, fbUser),
        fbUser,
      });

      await removeVideoFromCache(vid.id);
      setLegacyLocalVideos((prev) => prev.filter((item) => item.id !== vid.id));
      if (activeVideoId === vid.id) {
        setActiveVideoId(newVideoId);
      }
      onToast(`saved "${vid.title}" to cloud`);
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not upload local video to cloud.'));
    } finally {
      setSyncingLegacyId(null);
    }
  };

  const handleLike = async (vid: UnifiedVideoItem) => {
    if (vid.isLegacyLocal) {
      onToast('save this local video to cloud first to like it.');
      return;
    }
    if (user?.banned) {
      onToast('this account is banned.');
      return;
    }
    const fbUser = await ensureCloudAuth();
    if (!fbUser) return;

    const currentlyLiked = likedVideoIds.has(vid.id);
    try {
      const nextLiked = await toggleCloudVideoLike(vid.id, currentlyLiked, fbUser);
      setLikedVideoIds((prev) => {
        const next = new Set(prev);
        if (nextLiked) next.add(vid.id);
        else next.delete(vid.id);
        return next;
      });
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not update like.'));
    }
  };

  const handleSubscribe = async (vid: UnifiedVideoItem) => {
    if (vid.isLegacyLocal || !vid.channelKey) {
      onToast('save this local video to cloud first to subscribe.');
      return;
    }
    if (user?.banned) {
      onToast('this account is banned.');
      return;
    }
    const fbUser = await ensureCloudAuth();
    if (!fbUser) return;
    if (fbUser.uid === vid.ownerUid) return;

    const currentlySubbed = subscribedChannelKeys.has(vid.channelKey);
    try {
      const nextSubbed = await toggleCloudChannelSubscription(
        vid.channelKey,
        vid.channelName,
        currentlySubbed,
        fbUser
      );
      setSubscribedChannelKeys((prev) => {
        const next = new Set(prev);
        if (nextSubbed) next.add(vid.channelKey);
        else next.delete(vid.channelKey);
        return next;
      });
      setChannelsMap((prev) => {
        const current = prev[vid.channelKey];
        const nextCount = Math.max(0, (current?.subscriberCount ?? vid.subscriberCount) + (nextSubbed ? 1 : -1));
        return {
          ...prev,
          [vid.channelKey]: {
            channelKey: vid.channelKey,
            ownerUid: vid.ownerUid,
            channelName: vid.channelName,
            subscriberCount: nextCount,
          },
        };
      });
      onToast(
        nextSubbed
          ? `subscribed to ${vid.channelName}`
          : `unsubscribed from ${vid.channelName}`
      );
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not update subscription.'));
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVideo) return;
    if (activeVideo.isLegacyLocal) {
      onToast('save this local video to cloud first to comment.');
      return;
    }
    if (user?.banned) {
      onToast('this account is banned and cannot post comments.');
      return;
    }
    const fbUser = await ensureCloudAuth();
    if (!fbUser) return;

    const clean = commentBody.trim();
    if (!clean) {
      onToast('write a comment first.');
      return;
    }

    setPostingComment(true);
    try {
      await addCloudVideoComment({
        videoId: activeVideo.id,
        body: clean,
        preferredAuthorName: user?.username,
        fbUser,
      });
      setCommentBody('');
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not post comment.'));
    } finally {
      setPostingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!activeVideo || activeVideo.isLegacyLocal) return;
    try {
      await deleteCloudVideoComment(activeVideo.id, commentId);
      onToast('comment removed');
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not remove comment.'));
    }
  };

  const handleDelete = async (vid: UnifiedVideoItem) => {
    if (vid.isLegacyLocal) {
      await removeVideoFromCache(vid.id);
      setLegacyLocalVideos((prev) => prev.filter((item) => item.id !== vid.id));
      if (activeVideoId === vid.id) {
        setActiveVideoId(null);
      }
      onToast('video removed');
      return;
    }

    try {
      await deleteCloudVideo(vid.id);
      if (activeVideoId === vid.id) {
        setActiveVideoId(null);
      }
      onToast('cloud video removed');
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not remove cloud video.'));
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingVideo || !reportingVideo.cloudRecord) return;
    const fbUser = await ensureCloudAuth();
    if (!fbUser) return;

    if (!reportReason.trim()) {
      onToast('enter a reason for reporting.');
      return;
    }
    try {
      await reportCloudVideo({
        video: reportingVideo.cloudRecord,
        reason: reportReason.trim(),
        preferredReporterName: user?.username,
        fbUser,
      });
      setReportingVideo(null);
      setReportReason('');
      onToast('report submitted');
    } catch (err) {
      onToast(getFriendlyFirestoreError(err, 'could not submit report.'));
    }
  };

  const handleActiveVideoLoadedData = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (!activeVideo || activeVideo.posterDataUrl) return;
    const captured = captureCompactFrameFromVideo(e.currentTarget);
    if (!captured) return;
    setPosters((prev) => ({ ...prev, [activeVideo.id]: captured }));
    void savePosterToCache(activeVideo.id, captured);
    if (!activeVideo.isLegacyLocal && cloudUser && cloudUser.uid === activeVideo.ownerUid) {
      void updateCloudVideoPoster(activeVideo.id, captured).catch(() => {});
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

  const activeChannelName = derivePublicDisplayName(user?.username, cloudUser);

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
            placeholder="search cloud videos or channels..."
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
                if (!cloudUser) {
                  void handleCloudSignIn();
                  return;
                }
                setFeedFilter('subscriptions');
              }}
            >
              subscriptions ({subscribedCount})
            </button>
          </div>

          {cloudUser ? (
            <button
              type="button"
              className="secondary-button watch-cloud-btn"
              onClick={() => void handleCloudSignOut()}
              title="sign out of Google cloud sync"
            >
              cloud: {activeChannelName}
            </button>
          ) : (
            <button
              type="button"
              className="secondary-button watch-cloud-btn"
              disabled={signingInCloud}
              onClick={() => void handleCloudSignIn()}
            >
              {signingInCloud ? 'signing in...' : 'google sign in'}
            </button>
          )}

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
          <span>{loadError}</span>
          <button
            type="button"
            className="secondary-button"
            onClick={() => window.location.reload()}
          >
            retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="no-result">loading cloud videos...</div>
      ) : visible.length === 0 ? (
        <div className="no-result">
          {feedFilter === 'subscriptions'
            ? 'no videos from your subscriptions yet. subscribe to a channel from any video.'
            : 'no cloud videos yet. click upload video to publish the first one across all browsers and accounts.'}
        </div>
      ) : (
        <div className="watch-grid">
          {visible.map((vid) => (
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
              <WatchVideoThumb video={vid} posterUrl={posters[vid.id]} />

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

                  {vid.isLegacyLocal && (
                    <button
                      type="button"
                      className="secondary-button watch-sub-btn"
                      disabled={syncingLegacyId === vid.id}
                      onClick={() => void handleSyncLegacyToCloud(vid)}
                    >
                      {syncingLegacyId === vid.id ? 'uploading...' : 'save to cloud'}
                    </button>
                  )}

                  {!vid.isLegacyLocal && (!cloudUser || cloudUser.uid !== vid.ownerUid) && (
                    <button
                      type="button"
                      className={`secondary-button watch-sub-btn ${vid.viewerSubscribed ? 'is-subscribed' : ''}`}
                      onClick={() => void handleSubscribe(vid)}
                    >
                      {vid.viewerSubscribed ? 'subscribed' : 'subscribe'}
                    </button>
                  )}

                  {canManageVideo(vid) && (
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
          ))}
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
                {playerLoading ? (
                  <div className="watch-player-loading">
                    <span>loading cloud video...</span>
                  </div>
                ) : playerError ? (
                  <div className="watch-player-loading">
                    <span>{playerError}</span>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setPlayerRetryKey((k) => k + 1)}
                    >
                      retry
                    </button>
                  </div>
                ) : activePlaybackUrl ? (
                  <video
                    key={`${activeVideo.id}:${activePlaybackUrl}`}
                    controls
                    autoPlay
                    playsInline
                    poster={activeVideo.posterDataUrl || posters[activeVideo.id] || undefined}
                    src={activePlaybackUrl}
                    onLoadedData={handleActiveVideoLoadedData}
                    className="watch-fs-video"
                  />
                ) : null}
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
                    {activeVideo.isLegacyLocal ? (
                      <button
                        type="button"
                        className="watch-fs-sub-btn"
                        disabled={syncingLegacyId === activeVideo.id}
                        onClick={() => void handleSyncLegacyToCloud(activeVideo)}
                      >
                        {syncingLegacyId === activeVideo.id ? 'uploading...' : 'save to cloud'}
                      </button>
                    ) : cloudUser && cloudUser.uid === activeVideo.ownerUid ? (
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

                    {canManageVideo(activeVideo) && (
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => void handleDelete(activeVideo)}
                      >
                        remove
                      </button>
                    )}

                    {!activeVideo.isLegacyLocal &&
                      (!cloudUser || cloudUser.uid !== activeVideo.ownerUid) && (
                        <button
                          type="button"
                          className="watch-fs-ghost-btn"
                          onClick={() => {
                            if (!cloudUser) {
                              void handleCloudSignIn();
                              return;
                            }
                            setReportingVideo(activeVideo);
                          }}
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

              {activeVideo.isLegacyLocal ? (
                <div className="watch-comment-signin">
                  <p>
                    this older video is only in this browser&apos;s cache. click save to cloud to
                    share it across all browsers and enable comments.
                  </p>
                </div>
              ) : user?.banned ? (
                <div className="watch-comment-signin">
                  <p style={{ color: '#f3a198' }}>
                    this account is banned and cannot post comments.
                  </p>
                </div>
              ) : !cloudUser ? (
                <div className="watch-comment-signin">
                  <p>sign in with Google to post comments on cloud videos.</p>
                  <button
                    type="button"
                    className="primary-button"
                    disabled={signingInCloud}
                    onClick={() => void handleCloudSignIn()}
                  >
                    {signingInCloud ? 'signing in...' : 'sign in with google'}
                  </button>
                </div>
              ) : (
                <form className="watch-comment-form" onSubmit={handlePostComment}>
                  <textarea
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder={`comment as ${activeChannelName}...`}
                    rows={2}
                    maxLength={MAX_COMMENT_LENGTH}
                  />
                  <div className="watch-comment-form-foot">
                    <span className="mono-num">
                      {commentBody.length}/{MAX_COMMENT_LENGTH}
                    </span>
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
                  comments.map((c) => {
                    const canDelete = Boolean(
                      cloudUser &&
                        (cloudUser.uid === c.authorId ||
                          cloudUser.uid === activeVideo.ownerUid ||
                          isCloudAdmin(cloudUser))
                    );
                    return (
                      <div key={c.id} className="watch-comment-item">
                        <div className="watch-comment-item-head">
                          <strong>{c.authorUsername}</strong>
                          <span className="mono-num">
                            {toJohnDate(new Date(c.createdAt)).formatted}
                          </span>
                          {canDelete && (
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
                    );
                  })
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
            if (e.target === e.currentTarget && !uploading) setShowUploadModal(false);
          }}
        >
          <div className="modal watch-modal">
            <button
              type="button"
              className="close-modal"
              disabled={uploading}
              onClick={() => setShowUploadModal(false)}
              aria-label="close"
            >
              ×
            </button>
            <p className="eyebrow">johnnowatch cloud studio</p>
            <h2>upload cloud video</h2>

            {user?.banned ? (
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
            ) : !cloudUser ? (
              <div>
                <p>
                  sign in with Google to save videos to the cloud so everyone sees the same video
                  library across any browser or account.
                </p>
                {!user && (
                  <p style={{ marginTop: 8, fontSize: 13 }}>
                    want your John Browser username as your channel name?{' '}
                    <button
                      type="button"
                      className="secondary-button"
                      style={{ padding: '4px 9px', fontSize: 12, marginLeft: 4 }}
                      onClick={() => {
                        setShowUploadModal(false);
                        onOpenAuth();
                      }}
                    >
                      sign in to john browser
                    </button>
                  </p>
                )}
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
                    disabled={signingInCloud}
                    onClick={() => void handleCloudSignIn()}
                  >
                    {signingInCloud ? 'signing in...' : 'sign in with google'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpload}>
                <p style={{ marginBottom: 12 }}>
                  publishing to cloud channel <strong>{activeChannelName}</strong> (visible on all
                  accounts &amp; browsers)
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
                    maxLength={MAX_TITLE_LENGTH}
                    disabled={uploading}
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
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    disabled={uploading}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="johnnowatchFileInput">
                    video file (mp4, webm, ogg, mov, max 15mb)
                  </label>
                  <input
                    id="johnnowatchFileInput"
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime,.m4v"
                    disabled={uploading}
                    onChange={(e) => {
                      const picked = e.target.files?.[0] ?? null;
                      if (picked && picked.size > MAX_CLOUD_VIDEO_BYTES) {
                        onToast('cloud videos must be 15mb or smaller.');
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
                  {uploading && (
                    <div className="watch-upload-progress" aria-live="polite">
                      <div className="watch-upload-progress-track">
                        <div
                          className="watch-upload-progress-fill"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <span className="watch-upload-progress-label mono-num">
                        saving video to cloud... {uploadProgress}%
                      </span>
                    </div>
                  )}
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={uploading}
                    onClick={() => setShowUploadModal(false)}
                  >
                    cancel
                  </button>
                  <button type="submit" className="primary-button" disabled={uploading}>
                    {uploading ? `uploading ${uploadProgress}%...` : `publish to cloud`}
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
              reporting &ldquo;{reportingVideo.title}&rdquo; by {reportingVideo.channelName}.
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
                  maxLength={MAX_REPORT_REASON_LENGTH}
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
