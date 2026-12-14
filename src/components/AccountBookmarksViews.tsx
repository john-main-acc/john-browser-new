import React, { useEffect, useState } from 'react';
import type { BookmarkItem, SuggestionRecord, UserPublic } from '../../shared/types';
import { apiFetch } from '../utils/api';
import { BG_MUSIC_TRACKS, getBgMusicTrack, type BgMusicTrackId } from '../utils/bgMusic';
import { useLanguage, type BrowserLanguage } from '../utils/i18n';
import { formatJohnDateTime } from '../utils/johnCalendar';
import { JohnIcon } from './Icons';

export function AuthModal({
  initialMode = 'login',
  needsAdminSetup = false,
  onClose,
  onSuccess,
  onToast,
}: {
  initialMode?: 'login' | 'register' | 'admin-setup';
  needsAdminSetup?: boolean;
  onClose: () => void;
  onSuccess: (payload: {
    token: string;
    user: UserPublic;
    bookmarks: BookmarkItem[];
    needsAdminSetup?: boolean;
  }) => void;
  onToast: (msg: string) => void;
}) {
  const [mode, setMode] = useState<'login' | 'register' | 'admin-setup'>(initialMode);
  const [username, setUsername] = useState(initialMode === 'admin-setup' ? 'john' : '');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const charCount = [...password].length;
  const tooLong = (mode === 'register' || mode === 'admin-setup') && charCount > 15;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUser = username.trim() || (mode === 'admin-setup' ? 'john' : '');
    if (!trimmedUser) {
      onToast('enter a username.');
      return;
    }
    if (charCount < 1) {
      onToast('password cannot be empty.');
      return;
    }
    if (tooLong) {
      onToast('password must be 1 to 15 characters.');
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === 'admin-setup'
          ? '/api/auth/admin-setup'
          : mode === 'register'
            ? '/api/auth/register'
            : '/api/auth/login';
      const data = await apiFetch<{
        token: string;
        user: UserPublic;
        bookmarks: BookmarkItem[];
        needsAdminSetup?: boolean;
      }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ username: trimmedUser, password }),
      });
      onSuccess(data);
      onToast(
        mode === 'admin-setup'
          ? `administrator account ${data.user.username} created`
          : mode === 'register'
            ? `welcome, ${data.user.username}`
            : `signed in as ${data.user.username}`
      );
      onClose();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button type="button" className="close-modal" onClick={onClose} aria-label="close">
          ×
        </button>
        <p className="eyebrow">john browser account</p>
        <h2>
          {mode === 'admin-setup'
            ? 'first-run administrator setup'
            : mode === 'register'
              ? 'create account'
              : 'sign in'}
        </h2>
        <p>
          {mode === 'admin-setup'
            ? 'no administrator exists yet. set an initial administrator username and password once.'
            : mode === 'register'
              ? 'register a unique username and any unicode password up to 15 characters.'
              : 'sign in to access your inbox, notifications, bookmarks, uploads, and suggestion history.'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label className="field-label" htmlFor="authUsername">
              username
            </label>
            <input
              id="authUsername"
              className="tool-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={
                mode === 'admin-setup'
                  ? 'john'
                  : mode === 'register'
                    ? 'choose a username...'
                    : 'enter username...'
              }
              autoComplete="username"
            />
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="field-label" htmlFor="authPassword">
                {mode === 'register' || mode === 'admin-setup'
                  ? 'password (almost any unicode, max 15 characters)'
                  : 'password'}
              </label>
              {(mode === 'register' || mode === 'admin-setup') && (
                <span
                  className="mono-num"
                  style={{ fontSize: 11, color: tooLong ? '#822b23' : '#6c7958', fontWeight: 700 }}
                >
                  {charCount} / 15
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="authPassword"
                className="tool-input"
                style={{ textTransform: 'none' }}
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === 'register' || mode === 'admin-setup'
                    ? 'up to 15 unicode characters...'
                    : 'enter password...'
                }
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowPw((v) => !v)}
              >
                {showPw ? 'hide' : 'show'}
              </button>
            </div>
          </div>

          <div className="modal-actions" style={{ flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                const nextMode = mode === 'register' ? 'login' : 'register';
                setMode(nextMode);
              }}
            >
              {mode === 'register' ? 'already have an account? sign in' : 'create account'}
            </button>
            {needsAdminSetup && mode !== 'admin-setup' && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setMode('admin-setup');
                  if (!username.trim()) setUsername('john');
                }}
              >
                claim admin
              </button>
            )}
            <button type="submit" className="primary-button" disabled={loading || tooLong}>
              {loading
                ? 'please wait...'
                : mode === 'admin-setup'
                  ? 'create admin'
                  : mode === 'register'
                    ? 'create'
                    : 'sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function FirstRunAdminSetupPanel({
  onSuccess,
  onToast,
}: {
  onSuccess: (payload: {
    token: string;
    user: UserPublic;
    bookmarks: BookmarkItem[];
    needsAdminSetup?: boolean;
  }) => void;
  onToast: (msg: string) => void;
}) {
  const [username, setUsername] = useState('john');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const charCount = [...password].length;
  const tooLong = charCount > 15;

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (charCount < 1 || tooLong) {
      onToast('password must be 1 to 15 characters.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch<{
        token: string;
        user: UserPublic;
        bookmarks: BookmarkItem[];
        needsAdminSetup?: boolean;
      }>('/api/auth/admin-setup', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim() || 'john', password }),
      });
      onSuccess(data);
      onToast(`administrator account ${data.user.username} created`);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel" style={{ marginBottom: 16 }}>
      <h3>first-run administrator setup</h3>
      <p>
        no administrator account has been configured yet. choose an administrator password once to activate page approvals and moderation controls.
      </p>
      <form onSubmit={handleClaim} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
        <div className="field" style={{ marginBottom: 0, flex: '1 1 160px' }}>
          <label className="field-label" htmlFor="setupAdminUser">
            admin username
          </label>
          <input
            id="setupAdminUser"
            className="tool-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="john"
            autoComplete="username"
          />
        </div>
        <div className="field" style={{ marginBottom: 0, flex: '2 1 220px' }}>
          <label className="field-label" htmlFor="setupAdminPw">
            admin password ({charCount}/15)
          </label>
          <input
            id="setupAdminPw"
            className="tool-input"
            style={{ textTransform: 'none' }}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="1 to 15 characters..."
            autoComplete="new-password"
          />
        </div>
        <button type="submit" className="primary-button" disabled={loading || tooLong || charCount < 1}>
          {loading ? 'setting up...' : 'claim administrator access'}
        </button>
      </form>
    </div>
  );
}

export function AccountView({
  user,
  needsAdminSetup = false,
  bookmarksCount,
  historyCount,
  onOpenAuth,
  onAdminClaimed,
  onLogout,
  onNavigate,
  onToast,
}: {
  user: UserPublic | null;
  needsAdminSetup?: boolean;
  bookmarksCount: number;
  historyCount: number;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onAdminClaimed: (payload: {
    token: string;
    user: UserPublic;
    bookmarks: BookmarkItem[];
    needsAdminSetup?: boolean;
  }) => void;
  onLogout: () => void;
  onNavigate: (page: string, title: string, query?: string) => void;
  onToast: (msg: string) => void;
}) {
  const { t } = useLanguage();
  const [mySuggestions, setMySuggestions] = useState<SuggestionRecord[]>([]);

  useEffect(() => {
    if (!user) {
      setMySuggestions([]);
      return;
    }
    apiFetch<{ suggestions: SuggestionRecord[] }>('/api/suggestions/mine')
      .then((d) => setMySuggestions(d.suggestions))
      .catch((err) => onToast((err as Error).message));
  }, [user?.id]);

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="user" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('account.eyebrow')}</p>
            <h1 className="page-title">{t('account.title')}</h1>
            <p className="page-subtitle">
              {t('account.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {!user && needsAdminSetup && (
        <FirstRunAdminSetupPanel onSuccess={onAdminClaimed} onToast={onToast} />
      )}

      {user?.banned && (
        <div
          className="panel"
          style={{
            marginBottom: 16,
            background: '#f9e6e4',
            borderColor: '#e4bdb9',
            color: '#7a251d',
          }}
        >
          <h3 style={{ color: '#7a251d' }}>account banned</h3>
          <p style={{ color: '#7a251d' }}>
            reason: {user.banReason}
            {user.banCustomReason ? ` (${user.banCustomReason})` : ''}. messaging, uploading, and submitting suggestions are disabled.
          </p>
        </div>
      )}

      <div className="content-grid">
        <div className="panel">
          <h3>{t('account.current')}</h3>
          {user ? (
            <>
              <p>
                <strong>{user.username}</strong>
                <br />
                {user.role === 'admin' ? 'main john administrator' : 'registered contributor'} · id{' '}
                <span className="mono-num">{user.id}</span>
              </p>
              <div className="tools-row">
                {user.role === 'admin' && (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => onNavigate('admin', 'admin dashboard')}
                  >
                    {t('home.adminBtn')}
                  </button>
                )}
                <button type="button" className="secondary-button" onClick={onLogout}>
                  {t('account.signOut')}
                </button>
              </div>
            </>
          ) : (
            <>
              <p>
                <strong>{t('account.visitor')}</strong>
                <br />
                {t('account.visitorDesc')}
              </p>
              <div className="tools-row">
                <button type="button" className="primary-button" onClick={() => onOpenAuth('login')}>
                  {t('account.signIn')}
                </button>
                <button type="button" className="secondary-button" onClick={() => onOpenAuth('register')}>
                  {t('account.create')}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="panel">
          <h3>{t('account.savedData')}</h3>
          <p>
            {bookmarksCount} saved bookmarks · {historyCount} tab history entries
          </p>
          <div className="tools-row">
            <button type="button" className="secondary-button" onClick={() => onNavigate('bookmarks', 'bookmarks')}>
              {t('account.openBookmarks')}
            </button>
            <button type="button" className="secondary-button" onClick={() => onNavigate('johnno-mail', 'johnno mail')}>
              {t('account.openMail')}
            </button>
          </div>
        </div>
      </div>

      {user && (
        <div style={{ marginTop: 26 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 19 }}>{t('account.mySuggestions')}</h3>
          {mySuggestions.length === 0 ? (
            <div className="no-result">
              you have not submitted any suggestions yet. use "suggest a change" on any article to contribute.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {mySuggestions.map((s) => (
                <div key={s.id} className="panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div>
                      <span className={`status-badge status-${s.status}`}>{s.status}</span>
                      <strong style={{ marginLeft: 8 }}>
                        {s.type === 'new_page' ? `new page: ${s.proposedTitle}` : `${s.targetPageTitle} (${s.sectionName})`}
                      </strong>
                    </div>
                    <span className="mono-num" style={{ fontSize: 11, color: '#758266' }}>
                      {formatJohnDateTime(s.createdAt)}
                    </span>
                  </div>
                  <p style={{ marginTop: 8, fontSize: 13 }}>{s.proposedContent}</p>
                  {s.reviewNote && (
                    <p style={{ marginTop: 6, fontSize: 12, color: '#566c27' }}>
                      admin note: {s.reviewNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function BookmarksView({
  user,
  bookmarks,
  onNavigate,
  onOpenAuth,
}: {
  user: UserPublic | null;
  bookmarks: BookmarkItem[];
  onNavigate: (page: string, title: string, query?: string) => void;
  onOpenAuth: () => void;
}) {
  const { t } = useLanguage();
  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="bookmark" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('bookmarks.eyebrow')}</p>
            <h1 className="page-title">{t('bookmarks.title')}</h1>
            <p className="page-subtitle">
              {user ? `pages saved to ${user.username}'s account.` : 'pages saved in this browser session.'}
            </p>
          </div>
        </div>
      </div>

      {!user && (
        <div className="panel" style={{ marginBottom: 16 }}>
          <p style={{ marginBottom: 10 }}>sign in to sync your personal bookmarks across sessions and devices.</p>
          <button type="button" className="primary-button" onClick={onOpenAuth}>
            {t('account.signIn')}
          </button>
        </div>
      )}

      {bookmarks.length === 0 ? (
        <div className="no-result">
          {t('bookmarks.empty')}
        </div>
      ) : (
        <div className="article-list">
          {bookmarks.map((b) => (
            <button
              key={b.id}
              type="button"
              className="article-card"
              onClick={() => onNavigate(b.page, b.title, b.query)}
            >
              <div className="card-meta">{t('bookmarks.eyebrow')}</div>
              <h3>{b.title}</h3>
              <p>{t('search.openFull')}</p>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function HistoryView({
  history,
  onClear,
  onNavigate,
}: {
  history: { title: string; page: string; query: string; date: number }[];
  onClear: () => void;
  onNavigate: (page: string, title: string, query?: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="history" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('history.eyebrow')}</p>
            <h1 className="page-title">{t('history.title')}</h1>
            <p className="page-subtitle">{t('history.subtitle')}</p>
          </div>
        </div>
        {history.length > 0 && (
          <div className="page-heading-actions">
            <button type="button" className="secondary-button" onClick={onClear}>
              {t('history.clear')}
            </button>
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div className="no-result">{t('history.empty')}</div>
      ) : (
        <div className="article-list">
          {history.slice(0, 40).map((item, idx) => (
            <button
              key={`${item.date}-${idx}`}
              type="button"
              className="article-card"
              onClick={() => onNavigate(item.page, item.title, item.query)}
            >
              <div className="card-meta mono-num">{formatJohnDateTime(item.date)}</div>
              <h3>{item.title}</h3>
              <p>{t('search.openFull')}</p>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function SettingsView({
  bgMusicEnabled,
  bgMusicPlaying,
  bgMusicBlocked,
  bgMusicVolume,
  bgMusicTrack,
  onToggleBgMusic,
  onChangeBgMusicVolume,
  onSelectBgMusicTrack,
  onClearHistory,
  onOpenProposePage,
}: {
  bgMusicEnabled: boolean;
  bgMusicPlaying: boolean;
  bgMusicBlocked: boolean;
  bgMusicVolume: number;
  bgMusicTrack: BgMusicTrackId;
  onToggleBgMusic: () => void;
  onChangeBgMusicVolume: (volume: number) => void;
  onSelectBgMusicTrack: (track: BgMusicTrackId) => void;
  onClearHistory: () => void;
  onOpenProposePage: () => void;
}) {
  const { lang, setLang, toggleLang, t } = useLanguage();
  const activeTrack = getBgMusicTrack(bgMusicTrack);
  const statusLabel = !bgMusicEnabled
    ? 'off'
    : bgMusicPlaying
      ? `playing ${activeTrack.label} on continuous loop`
      : bgMusicBlocked
        ? 'paused by browser autoplay policy (click anywhere to resume)'
        : activeTrack.kind === 'jukebox'
          ? 'connecting to external player...'
          : 'loading audio track...';

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="settings" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('settings.eyebrow')}</p>
            <h1 className="page-title">{t('settings.title')}</h1>
            <p className="page-subtitle">{t('settings.subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="content-grid">
        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <JohnIcon name="globe" size={18} />
            <span>{t('settings.languageTitle')}</span>
          </h3>
          <p>{t('settings.languageDesc')}</p>
          <div className="field" style={{ marginTop: 12, marginBottom: 12 }}>
            <label className="field-label" htmlFor="browserLanguageSelect">
              {t('settings.languageLabel')}
            </label>
            <select
              id="browserLanguageSelect"
              className="tool-select"
              value={lang}
              onChange={(e) => setLang(e.target.value as BrowserLanguage)}
            >
              <option value="en">{t('settings.langEnglish')}</option>
              <option value="sj">{t('settings.langSjenaru')}</option>
            </select>
          </div>
          <div className="tools-row">
            <button type="button" className="primary-button" onClick={toggleLang}>
              {lang === 'en' ? t('settings.switchToSjenaru') : t('settings.switchToEnglish')}
            </button>
          </div>
        </div>

        <div className="panel">
          <h3>{t('settings.appearanceTitle')}</h3>
          <p>{t('settings.appearanceDesc')}</p>
        </div>

        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <JohnIcon name="music" size={18} />
            <span>{t('settings.musicTitle')}</span>
          </h3>
          <p>
            plays the selected track continuously across tabs until turned off. status: <strong>{statusLabel}</strong>.
          </p>
          <div className="field" style={{ marginTop: 12, marginBottom: 12 }}>
            <label className="field-label" htmlFor="bgMusicTrackSelect">
              {t('settings.musicTrackLabel')}
            </label>
            <select
              id="bgMusicTrackSelect"
              className="tool-select"
              value={bgMusicTrack}
              onChange={(e) => onSelectBgMusicTrack(e.target.value as BgMusicTrackId)}
            >
              {BG_MUSIC_TRACKS.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.label}
                </option>
              ))}
            </select>
          </div>
          <div className="tools-row" style={{ alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <button
              type="button"
              className={bgMusicEnabled ? 'primary-button' : 'secondary-button'}
              onClick={onToggleBgMusic}
              aria-pressed={bgMusicEnabled}
            >
              {bgMusicEnabled ? t('settings.musicOn') : t('settings.musicOff')}
            </button>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#465b22', fontWeight: 700 }}>
              <span>{t('settings.volume')}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(bgMusicVolume * 100)}
                onChange={(e) => onChangeBgMusicVolume(Number(e.target.value) / 100)}
                aria-label="background music volume"
              />
              <span className="mono-num" style={{ minWidth: 36 }}>
                {Math.round(bgMusicVolume * 100)}%
              </span>
            </label>
          </div>
          <p style={{ marginTop: 10, fontSize: 12, color: '#6b775f' }}>
            track: <strong>{activeTrack.title}</strong>
            {activeTrack.sourceUrl ? (
              <>
                {' · '}
                source:{' '}
                <a
                  href={activeTrack.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#465b22', textDecoration: 'underline' }}
                >
                  {activeTrack.sourceUrl}
                </a>
              </>
            ) : null}
          </p>
        </div>

        <div className="panel">
          <h3>{t('settings.historyTitle')}</h3>
          <p>{t('settings.historyDesc')}</p>
          <div className="tools-row">
            <button type="button" className="secondary-button" onClick={onClearHistory}>
              {t('settings.clearHistory')}
            </button>
            <button type="button" className="secondary-button" onClick={onOpenProposePage}>
              {t('home.proposeBtn')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutView() {
  const { t } = useLanguage();
  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="globe" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('about.eyebrow')}</p>
            <h1 className="page-title">{t('about.title')}</h1>
            <p className="page-subtitle">{t('home.tagline')}</p>
          </div>
        </div>
      </div>

      <div className="article-body">
        <p>
          john browser is a community-driven browser, study reference, and communication platform built around science, math, logic, sjenaru notebook, johnnowatch, and johnno mail.
        </p>
        <p>
          anyone can explore public content and suggest improvements. official pages stay under the review and publishing control of main john, with full revision history.
        </p>
        <p>
          its design keeps the charcoal browser header, lime and chartreuse accents, and calm light reading surfaces.
        </p>
        <p>
          the atom and logic illustrations on the subject shortcuts use the two images supplied for this project.
        </p>
      </div>
    </section>
  );
}
