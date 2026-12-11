import { useEffect, useState } from 'react';
import type { BrowserTab, NotificationCategory, NotificationRecord, UserPublic } from '../../shared/types';
import { toJohnDate } from '../utils/johnCalendar';
import { JohnIcon } from './Icons';

interface BrowserHeaderProps {
  tabs: BrowserTab[];
  activeIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  isBookmarked: boolean;
  unreadNotifications: number;
  menuOpen: boolean;
  notifOpen: boolean;
  onBack: () => void;
  onForward: () => void;
  onSwitchTab: (index: number) => void;
  onCloseTab: (id: string) => void;
  onNewTab: () => void;
  onToggleBookmark: () => void;
  onToggleNotifications: () => void;
  onToggleMenu: () => void;
}

export function BrowserHeader({
  tabs,
  activeIndex,
  canGoBack,
  canGoForward,
  isBookmarked,
  unreadNotifications,
  menuOpen,
  notifOpen,
  onBack,
  onForward,
  onSwitchTab,
  onCloseTab,
  onNewTab,
  onToggleBookmark,
  onToggleNotifications,
  onToggleMenu,
}: BrowserHeaderProps) {
  const [johnDate, setJohnDate] = useState(() => toJohnDate());

  useEffect(() => {
    const updateDate = () => setJohnDate(toJohnDate());
    const id = window.setInterval(updateDate, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="browser-header">
      <div className="tabs-row">
        <div className="nav-arrows">
          <button
            type="button"
            className="nav-button"
            disabled={!canGoBack}
            onClick={onBack}
            aria-label="go back"
            title="back"
          >
            <JohnIcon name="back" size={21} />
          </button>
          <button
            type="button"
            className="nav-button"
            disabled={!canGoForward}
            onClick={onForward}
            aria-label="go forward"
            title="forward"
          >
            <JohnIcon name="forward" size={21} />
          </button>
        </div>

        <div className="tab-list" role="tablist">
          {tabs.map((tab, i) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              className={`tab ${i === activeIndex ? 'active' : ''}`}
              onClick={() => onSwitchTab(i)}
              title={tab.title}
            >
              <span className="tab-label">{tab.title}</span>
              {tabs.length > 1 && (
                <span
                  className="tab-close"
                  role="button"
                  aria-label="close tab"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                >
                  ×
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Strict top-right order: john date, 1. new tab (+), 2. bookmark (star), 3. notification, 4. settings menu */}
        <div className="tabs-actions">
          <div className="header-john-date" title="john date" aria-label="john date">
            {johnDate.formatted}
          </div>
          <button
            type="button"
            className="new-tab"
            onClick={onNewTab}
            aria-label="new tab"
            title="new tab"
          >
            <JohnIcon name="plus" size={22} />
          </button>
          <button
            type="button"
            className="header-action"
            style={{ color: isBookmarked ? 'var(--lime)' : '#b8c5a6' }}
            onClick={onToggleBookmark}
            aria-label="bookmark this page"
            title="bookmark this page"
          >
            <JohnIcon name="star" size={20} filled={isBookmarked} />
          </button>
          <button
            type="button"
            className={`header-action ${notifOpen ? 'is-active' : ''}`}
            style={{ color: unreadNotifications > 0 || notifOpen ? 'var(--lime)' : '#d5dfca' }}
            onClick={onToggleNotifications}
            aria-label="notifications"
            title="notifications"
          >
            <JohnIcon name="bell" size={20} />
            {unreadNotifications > 0 && (
              <span className="header-badge">{unreadNotifications > 99 ? '99+' : unreadNotifications}</span>
            )}
          </button>
          <button
            type="button"
            className={`header-action menu-action ${menuOpen ? 'is-active' : ''}`}
            onClick={onToggleMenu}
            aria-label="open menu"
            title="menu"
          >
            <JohnIcon name="menu" size={21} />
          </button>
        </div>
      </div>
    </header>
  );
}

interface MenuPopoverProps {
  user: UserPublic | null;
  unreadMail: number;
  onNavigate: (page: string, title: string, query?: string) => void;
  onOpenProposePage: () => void;
  onOpenAuth: () => void;
  onClose: () => void;
}

export function MenuPopover({
  user,
  unreadMail,
  onNavigate,
  onOpenProposePage,
  onOpenAuth,
  onClose,
}: MenuPopoverProps) {
  const go = (page: string, title: string, query = '') => {
    onClose();
    onNavigate(page, title, query);
  };

  return (
    <div className="menu-pop" role="menu">
      <button
        type="button"
        onClick={() => {
          onClose();
          if (user) onNavigate('account', 'account');
          else onOpenAuth();
        }}
      >
        <JohnIcon name="user" size={17} />
        <span>
          {user ? `account: ${user.username}` : 'sign in / create account'}
        </span>
      </button>

      <button type="button" onClick={() => go('bookmarks', 'bookmarks')}>
        <JohnIcon name="bookmark" size={17} />
        <span>bookmarks</span>
      </button>

      <button type="button" onClick={() => go('history', 'history')}>
        <JohnIcon name="history" size={17} />
        <span>history</span>
      </button>

      <div className="menu-divider" />
      <div className="menu-section-label">other apps</div>

      {/* Exact order: johnnowatch -> johnno mail -> sjenaru notebook */}
      <button type="button" onClick={() => go('johnnowatch', 'johnnowatch')}>
        <JohnIcon name="tv" size={17} />
        <span>johnnowatch</span>
      </button>

      <button type="button" onClick={() => go('johnno-mail', 'johnno mail')}>
        <JohnIcon name="mail" size={17} />
        <span>
          johnno mail{unreadMail > 0 ? ` (${unreadMail})` : ''}
        </span>
      </button>

      <button type="button" onClick={() => go('sjenaru-notebook', 'sjenaru notebook')}>
        <JohnIcon name="notebook" size={17} />
        <span>sjenaru notebook</span>
      </button>

      <button type="button" onClick={() => go('games', 'games')}>
        <JohnIcon name="games" size={17} />
        <span>games</span>
      </button>

      <div className="menu-divider" />

      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenProposePage();
        }}
      >
        <JohnIcon name="edit" size={17} />
        <span>propose new page</span>
      </button>

      {user?.role === 'admin' && (
        <button
          type="button"
          className="menu-highlight"
          onClick={() => go('admin', 'admin dashboard')}
        >
          <JohnIcon name="shield" size={17} />
          <span>admin dashboard</span>
        </button>
      )}

      <div className="menu-divider" />

      <button type="button" onClick={() => go('settings', 'settings')}>
        <JohnIcon name="settings" size={17} />
        <span>settings</span>
      </button>

      <button type="button" onClick={() => go('about', 'about')}>
        <JohnIcon name="globe" size={17} />
        <span>about</span>
      </button>
    </div>
  );
}

interface NotificationPopoverProps {
  user: UserPublic | null;
  notifications: NotificationRecord[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenNotification: (n: NotificationRecord) => void;
  onOpenAuth: () => void;
  onClose: () => void;
}

export function NotificationPopover({
  user,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenNotification,
  onOpenAuth,
  onClose,
}: NotificationPopoverProps) {
  const [filter, setFilter] = useState<'all' | NotificationCategory>('all');

  if (!user) {
    return (
      <div className="notif-pop" role="dialog" aria-label="notifications">
        <div className="notif-pop-head">
          <strong style={{ fontSize: 14 }}>notification centre</strong>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 0, color: '#d7e2c7', cursor: 'pointer' }}
            aria-label="close notifications"
          >
            ×
          </button>
        </div>
        <div style={{ padding: 18 }}>
          <p style={{ margin: '0 0 12px', color: '#5b664f', fontSize: 13, lineHeight: 1.5 }}>
            sign in to receive johnno mail alerts, suggestion status updates, and personal account notifications.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              onClose();
              onOpenAuth();
            }}
          >
            sign in or create account
          </button>
        </div>
      </div>
    );
  }

  const availableCategories: ('all' | NotificationCategory)[] =
    user.role === 'admin'
      ? ['all', 'admin', 'messages', 'suggestions', 'account']
      : ['all', 'messages', 'suggestions', 'account'];

  const filtered = notifications.filter((n) => {
    if (n.category === 'admin' && user.role !== 'admin') return false;
    if (filter === 'all') return true;
    return n.category === filter;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="notif-pop" role="dialog" aria-label="notification centre">
      <div className="notif-pop-head">
        <div>
          <strong style={{ fontSize: 14 }}>notification centre</strong>
          <span style={{ marginLeft: 8, fontSize: 11, color: '#b8c89f' }}>
            {unreadCount} unread
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              style={{
                background: 'rgba(198,255,53,0.16)',
                border: '1px solid rgba(198,255,53,0.32)',
                color: 'var(--lime)',
                borderRadius: 8,
                padding: '4px 8px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              mark all read
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 0, color: '#d7e2c7', fontSize: 18, cursor: 'pointer' }}
            aria-label="close notifications"
          >
            ×
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 6,
          padding: '8px 10px',
          borderBottom: '1px solid #e1e8d3',
          background: '#f2f6ea',
          flexWrap: 'wrap',
        }}
      >
        {availableCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`secondary-button ${filter === cat ? 'active-lime' : ''}`}
            style={{ padding: '4px 9px', fontSize: 11 }}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="notif-pop-body">
        {filtered.length === 0 ? (
          <div style={{ padding: 18, textAlign: 'center', color: '#6b775d', fontSize: 13 }}>
            no notifications in this category yet.
          </div>
        ) : (
          filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`notif-item ${n.isRead ? '' : 'unread'}`}
              onClick={() => {
                if (!n.isRead) onMarkRead(n.id);
                onOpenNotification(n);
                onClose();
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#587122' }}>
                  {n.category}
                  {!n.isRead ? ' · unread' : ''}
                </span>
                <span className="mono-num" style={{ fontSize: 10, color: '#788469' }}>
                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 750, color: '#20271d', marginBottom: 2 }}>
                {n.title}
              </div>
              <div style={{ fontSize: 12, color: '#58644d', lineHeight: 1.4 }}>{n.body}</div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
