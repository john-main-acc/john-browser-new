import React, { useEffect, useState } from 'react';
import type { UserPublic, VideoComment, VideoItem } from '../../shared/types';
import { apiFetch } from '../utils/api';
import { toJohnDate } from '../utils/johnCalendar';
import { JohnIcon } from './Icons';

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
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'subscriptions'>('all');

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [comments, setComments] = useState<VideoComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const [reportingVideo, setReportingVideo] = useState<VideoItem | null>(null);
  const [reportReason, setReportReason] = useState('');

  const activeVideo = activeVideoId ? videos.find((v) => v.id === activeVideoId) ?? null : null;

  const loadVideos = async () => {
    try {
      const data = await apiFetch<{ videos: VideoItem[] }>('/api/videos');
      setVideos(data.videos);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user && feedFilter === 'subscriptions') {
      setFeedFilter('all');
    }
    void loadVideos();
  }, [user?.id]);

  useEffect(() => {
    if (!activeVideoId) {
      setComments([]);
      setCommentBody('');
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
  }, [activeVideoId]);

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
    if (!title.trim()) {
      onToast('enter a video title.');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('video', file);
      const data = await apiFetch<{ videos: VideoItem[] }>('/api/videos', {
        method: 'POST',
        body: fd,
      });
      setVideos(data.videos);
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

  const handleLike = async (vid: VideoItem) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    try {
      const data = await apiFetch<{ videos: VideoItem[] }>(`/api/videos/${vid.id}/like`, {
        method: 'POST',
      });
      setVideos(data.videos);
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleSubscribe = async (vid: VideoItem) => {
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
      setVideos(data.videos);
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
      setVideos(data.videos);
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
      setVideos(data.videos);
      onToast('comment removed');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleDelete = async (vid: VideoItem) => {
    try {
      const data = await apiFetch<{ videos: VideoItem[] }>(`/api/videos/${vid.id}`, {
        method: 'DELETE',
      });
      setVideos(data.videos);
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
              <div className="watch-thumb">
                <video preload="metadata" muted playsInline src={vid.videoUrl} />
                <span className="watch-thumb-play" aria-hidden="true">
                  <JohnIcon name="play" size={20} filled />
                </span>
              </div>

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

                  {(!user || user.id !== vid.authorId) && (
                    <button
                      type="button"
                      className={`secondary-button watch-sub-btn ${vid.viewerSubscribed ? 'is-subscribed' : ''}`}
                      onClick={() => void handleSubscribe(vid)}
                    >
                      {vid.viewerSubscribed ? 'subscribed' : 'subscribe'}
                    </button>
                  )}

                  {user && (user.id === vid.authorId || user.role === 'admin') && (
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
                <video
                  key={activeVideo.id}
                  controls
                  autoPlay
                  playsInline
                  src={activeVideo.videoUrl}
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
                    {user && user.id === activeVideo.authorId ? (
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

                    {user && (user.id === activeVideo.authorId || user.role === 'admin') && (
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => void handleDelete(activeVideo)}
                      >
                        remove
                      </button>
                    )}

                    {user && user.id !== activeVideo.authorId && (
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

              {!user ? (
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
                    video file (mp4, webm, ogg, mov, max 40mb)
                  </label>
                  <input
                    id="johnnowatchFileInput"
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    style={{ fontSize: 13 }}
                  />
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
