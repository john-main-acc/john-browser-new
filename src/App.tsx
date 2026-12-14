import { useCallback, useEffect, useRef, useState } from 'react';
import { baseArticles, buildElementArticle, periodicElements } from '../shared/knowledge';
import type {
  BookmarkItem,
  BrowserTab,
  NotificationRecord,
  PageRecord,
  UserPublic,
} from '../shared/types';
import {
  AboutView,
  AccountView,
  AuthModal,
  BookmarksView,
  HistoryView,
  SettingsView,
} from './components/AccountBookmarksViews';
import { BrowserHeader, MenuPopover, NotificationPopover } from './components/BrowserChrome';
import { CalculatorView } from './components/CalculatorView';
import { ElectricsView } from './components/ElectricsView';
import { GamesView } from './components/GamesView';
import {
  ArticleView,
  EncyclopediaView,
  HomeView,
  MathView,
  SearchResultsView,
  SectionView,
  SubjectView,
} from './components/HomeAndLibrary';
import { JohnnoMailView } from './components/JohnnoMailView';
import { JohnnoWatchView } from './components/JohnnoWatchView';
import { LogicView } from './components/LogicView';
import { PeriodicTableView } from './components/PeriodicTableView';
import { SjenaruNotebookView } from './components/SjenaruNotebookView';
import {
  AdminDashboardView,
  SuggestModal,
  type SuggestModalDraft,
} from './components/SuggestionsAndAdminView';
import { apiFetch, getStoredToken, setStoredToken } from './utils/api';
import {
  getBgMusicTrack,
  isBgMusicTrackId,
  type BgMusicTrackId,
} from './utils/bgMusic';

const FALLBACK_PAGES: PageRecord[] = [
  ...baseArticles.map((a) => ({ ...a, isOfficial: true, updatedAt: Date.now() })),
  ...periodicElements.map((el) => ({ ...buildElementArticle(el), isOfficial: true, updatedAt: Date.now() })),
];

const FALLBACK_BG_SONG_HASH =
  'J5N08Untitledn401s0k08l00e0ft3xa7g0fj08r1O_c000U0000000000i0o3455T7v0uu0007f0000q8CB1610b380O01002vd030HU70U0000000000haIaE5c8c0X0a9400a1400a160X0a1b0X0aT0v0wu0000f0000q0wB18100O00d080w20h0y00000000000002000000E1c1400aT0v0yu0000f0000q0050Oa0d040wt1h0y0000000000151V000000E0cT0v0Au0000f0000q00B1920Oa0d230wu1h0y0000000000151N000000E0cTav0pu000af0000q000d040E0cb4RsjlNdn000id18Q4zgid000000PcPcO000i4x8i00000000000000p25xFAu94D9km6hVCCChWlezwbljyOOfg8Hpir3bZ0LENV6iyiYhO4Jzex4WvC6xg9UyRhBjFhBjFhBnqHApxJjBCGkpsBlhFjHhBAWQ9DjXCC3TETOBcDiziNOX7kID7pqFhVapxBezhcnkS4-9QEjeDVXazTDmiBhDhBhDhBnXqzlzizK8QoYxhhDhFhAWO_hX8iMgBiBakJoWtppQ-naRAkh2QVcOEOlRrmlkRtmwiHuo5cZ7OrmmChVL328BesVIIzQVOooKChQigYn1jfhZlE045_YqW00kw6Ee3giFi1R72hHG00hAdaom1l00ag3h6yw1w02Hg77hKE9kEBp3wYyw1Ao1E3wM0|https://file.garden/aqBYrMt0_KjIQBiK/Kwik%20Drums.wav|https://file.garden/aqBYrMt0_KjIQBiK/Drumbreak%201%20from%20penguinmod%20(4).wav';

interface BgMusicHostWindow extends Window {
  __bgMusicPlay?: (volume?: number) => { ready: boolean; playing: boolean; blocked: boolean };
  __bgMusicPause?: () => { ready: boolean; playing: boolean; blocked: boolean };
  __bgMusicSetVolume?: (volume: number) => void;
  __bgMusicGetStatus?: () => { ready: boolean; playing: boolean; blocked: boolean };
}

interface BgMusicParentWindow extends Window {
  __johnBgMusicDesired?: boolean;
  __johnBgMusicVolume?: number;
  __johnOnBgMusicStateChange?: (status: { ready: boolean; playing: boolean; blocked: boolean }) => void;
}

function makeTab(page = 'home', title = 'home', query = ''): BrowserTab {
  return {
    id: `t_${Math.random().toString(36).slice(2, 9)}`,
    title,
    page,
    query,
    history: [{ page, title, query }],
    index: 0,
  };
}

export default function App() {
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [makeTab()]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [user, setUser] = useState<UserPublic | null>(null);
  const [pages, setPages] = useState<PageRecord[]>(FALLBACK_PAGES);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [visitorBookmarks, setVisitorBookmarks] = useState<BookmarkItem[]>([]);
  const [historyLog, setHistoryLog] = useState<
    { title: string; page: string; query: string; date: number }[]
  >([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);

  const [bgMusicEnabled, setBgMusicEnabled] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('john_bg_music_enabled') === '1';
    } catch {
      return false;
    }
  });
  const [bgMusicVolume, setBgMusicVolume] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('john_bg_music_volume'));
      return Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.7;
    } catch {
      return 0.7;
    }
  });
  const [bgMusicTrack, setBgMusicTrack] = useState<BgMusicTrackId>(() => {
    try {
      const saved = window.localStorage.getItem('john_bg_music_track');
      return isBgMusicTrackId(saved) ? saved : 'bgm-1';
    } catch {
      return 'bgm-1';
    }
  });
  const [bgMusicSongHash, setBgMusicSongHash] = useState<string>(FALLBACK_BG_SONG_HASH);
  const [bgMusicPlaying, setBgMusicPlaying] = useState(false);
  const [bgMusicBlocked, setBgMusicBlocked] = useState(false);
  const musicFrameRef = useRef<HTMLIFrameElement | null>(null);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [suggestDraft, setSuggestDraft] = useState<SuggestModalDraft | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const refreshPages = useCallback(async () => {
    try {
      const data = await apiFetch<{ pages: PageRecord[] }>('/api/pages');
      if (Array.isArray(data.pages) && data.pages.length > 0) {
        setPages(data.pages);
      }
    } catch {
      // keep fallback pages if unreachable
    }
  }, []);

  const refreshNotificationsAndMail = useCallback(async (activeUser: UserPublic | null) => {
    if (!activeUser) {
      setNotifications([]);
      return;
    }
    try {
      const nData = await apiFetch<{ notifications: NotificationRecord[] }>('/api/notifications');
      setNotifications(nData.notifications);
    } catch {
      // ignore background poll errors
    }
  }, []);

  useEffect(() => {
    void refreshPages();
    apiFetch<{ user: UserPublic | null; bookmarks: BookmarkItem[]; needsAdminSetup?: boolean }>('/api/auth/me')
      .then((data) => {
        setNeedsAdminSetup(Boolean(data.needsAdminSetup));
        if (data.user) {
          setUser(data.user);
          setBookmarks(data.bookmarks || []);
          void refreshNotificationsAndMail(data.user);
        } else if (getStoredToken()) {
          setStoredToken(null);
        }
      })
      .catch(() => {
        setStoredToken(null);
      });
  }, [refreshPages, refreshNotificationsAndMail]);

  useEffect(() => {
    if (!user) return;
    const id = window.setInterval(() => {
      void refreshNotificationsAndMail(user);
    }, 12000);
    return () => window.clearInterval(id);
  }, [user, refreshNotificationsAndMail]);

  useEffect(() => {
    const closeOverlays = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        !target.closest('.menu-pop') &&
        !target.closest('.notif-pop') &&
        !target.closest('.tabs-actions')
      ) {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOverlays);
    return () => document.removeEventListener('mousedown', closeOverlays);
  }, []);

  const currentTab = tabs[activeIndex] || tabs[0];
  const selectedBgTrack = getBgMusicTrack(bgMusicTrack);
  const shouldMountBgMusicHost =
    selectedBgTrack.kind === 'jukebox' && (bgMusicEnabled || currentTab.page === 'settings');

  useEffect(() => {
    const parentWin = window as BgMusicParentWindow;
    const wantJukebox = bgMusicEnabled && selectedBgTrack.kind === 'jukebox';
    parentWin.__johnBgMusicDesired = wantJukebox;
    parentWin.__johnBgMusicVolume = bgMusicVolume;
    parentWin.__johnOnBgMusicStateChange = (status) => {
      if (selectedBgTrack.kind !== 'jukebox') return;
      setBgMusicPlaying(Boolean(status?.playing));
      setBgMusicBlocked(Boolean(status?.blocked));
    };
    return () => {
      parentWin.__johnOnBgMusicStateChange = undefined;
    };
  }, [bgMusicEnabled, bgMusicVolume, selectedBgTrack.kind]);

  useEffect(() => {
    if (!shouldMountBgMusicHost) return;
    let cancelled = false;
    apiFetch<{ songHash?: string }>('/api/music/resolve')
      .then((d) => {
        if (!cancelled && d.songHash) {
          setBgMusicSongHash(d.songHash);
        }
      })
      .catch(() => {
        // fallback hash already active
      });
    return () => {
      cancelled = true;
    };
  }, [shouldMountBgMusicHost]);

  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    audio.volume = bgMusicVolume;

    if (!bgMusicEnabled || selectedBgTrack.kind !== 'audio') {
      if (!audio.paused) {
        audio.pause();
      }
      if (selectedBgTrack.kind !== 'audio') {
        audio.currentTime = 0;
      }
      return;
    }

    const wantSrc = selectedBgTrack.src || '';
    if (wantSrc && audio.getAttribute('src') !== wantSrc) {
      audio.setAttribute('src', wantSrc);
      audio.load();
    }

    const onPlay = () => {
      setBgMusicPlaying(true);
      setBgMusicBlocked(false);
    };
    const onPause = () => {
      setBgMusicPlaying(false);
    };
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    if (audio.paused) {
      void audio
        .play()
        .then(() => {
          setBgMusicPlaying(true);
          setBgMusicBlocked(false);
        })
        .catch(() => {
          setBgMusicPlaying(false);
          setBgMusicBlocked(true);
        });
    } else {
      setBgMusicPlaying(true);
      setBgMusicBlocked(false);
    }

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, [bgMusicEnabled, bgMusicVolume, selectedBgTrack.kind, selectedBgTrack.src]);

  useEffect(() => {
    if (!bgMusicEnabled) {
      setBgMusicPlaying(false);
      setBgMusicBlocked(false);
      return;
    }
    const tryResume = () => {
      if (selectedBgTrack.kind === 'audio') {
        const audio = musicAudioRef.current;
        if (!audio || !audio.paused) return;
        audio.volume = bgMusicVolume;
        void audio
          .play()
          .then(() => {
            setBgMusicPlaying(true);
            setBgMusicBlocked(false);
          })
          .catch(() => {
            setBgMusicPlaying(false);
            setBgMusicBlocked(true);
          });
        return;
      }

      const hostWin = musicFrameRef.current?.contentWindow as BgMusicHostWindow | null;
      if (!hostWin?.__bgMusicGetStatus) return;
      const st = hostWin.__bgMusicGetStatus();
      if (!st.playing) {
        hostWin.__bgMusicPlay?.(bgMusicVolume);
      }
    };
    window.addEventListener('pointerdown', tryResume, { capture: true });
    window.addEventListener('keydown', tryResume, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', tryResume, { capture: true });
      window.removeEventListener('keydown', tryResume, { capture: true });
    };
  }, [bgMusicEnabled, bgMusicVolume, selectedBgTrack.kind]);

  const handleToggleBgMusic = useCallback(() => {
    const next = !bgMusicEnabled;
    const parentWin = window as BgMusicParentWindow;
    parentWin.__johnBgMusicDesired = next && selectedBgTrack.kind === 'jukebox';
    parentWin.__johnBgMusicVolume = bgMusicVolume;
    setBgMusicEnabled(next);
    try {
      window.localStorage.setItem('john_bg_music_enabled', next ? '1' : '0');
    } catch {
      // ignore storage errors
    }

    if (selectedBgTrack.kind === 'audio') {
      const audio = musicAudioRef.current;
      if (next && audio) {
        audio.volume = bgMusicVolume;
        void audio
          .play()
          .then(() => {
            setBgMusicPlaying(true);
            setBgMusicBlocked(false);
          })
          .catch(() => {
            setBgMusicPlaying(false);
            setBgMusicBlocked(true);
          });
        toast(`background music enabled (${selectedBgTrack.label})`);
      } else {
        audio?.pause();
        setBgMusicPlaying(false);
        setBgMusicBlocked(false);
        toast('background music turned off');
      }
      return;
    }

    const hostWin = musicFrameRef.current?.contentWindow as BgMusicHostWindow | null;
    if (next) {
      const status = hostWin?.__bgMusicPlay?.(bgMusicVolume);
      if (status) {
        setBgMusicPlaying(status.playing);
        setBgMusicBlocked(status.blocked);
      }
      toast(`background music enabled (${selectedBgTrack.label})`);
    } else {
      hostWin?.__bgMusicPause?.();
      setBgMusicPlaying(false);
      setBgMusicBlocked(false);
      toast('background music turned off');
    }
  }, [bgMusicEnabled, bgMusicVolume, selectedBgTrack.kind, selectedBgTrack.label, toast]);

  const handleChangeBgMusicVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setBgMusicVolume(clamped);
    (window as BgMusicParentWindow).__johnBgMusicVolume = clamped;
    try {
      window.localStorage.setItem('john_bg_music_volume', String(clamped));
    } catch {
      // ignore storage errors
    }
    if (musicAudioRef.current) {
      musicAudioRef.current.volume = clamped;
    }
    const hostWin = musicFrameRef.current?.contentWindow as BgMusicHostWindow | null;
    hostWin?.__bgMusicSetVolume?.(clamped);
  }, []);

  const handleSelectBgMusicTrack = useCallback(
    (nextTrackId: BgMusicTrackId) => {
      if (nextTrackId === bgMusicTrack) return;
      const nextTrack = getBgMusicTrack(nextTrackId);
      setBgMusicTrack(nextTrack.id);
      try {
        window.localStorage.setItem('john_bg_music_track', nextTrack.id);
      } catch {
        // ignore storage errors
      }

      const parentWin = window as BgMusicParentWindow;
      parentWin.__johnBgMusicDesired = bgMusicEnabled && nextTrack.kind === 'jukebox';
      parentWin.__johnBgMusicVolume = bgMusicVolume;

      const hostWin = musicFrameRef.current?.contentWindow as BgMusicHostWindow | null;
      const audio = musicAudioRef.current;

      if (nextTrack.kind === 'audio') {
        hostWin?.__bgMusicPause?.();
        if (audio) {
          if (nextTrack.src && audio.getAttribute('src') !== nextTrack.src) {
            audio.setAttribute('src', nextTrack.src);
            audio.load();
          }
          audio.currentTime = 0;
          audio.volume = bgMusicVolume;
          if (bgMusicEnabled) {
            void audio
              .play()
              .then(() => {
                setBgMusicPlaying(true);
                setBgMusicBlocked(false);
              })
              .catch(() => {
                setBgMusicPlaying(false);
                setBgMusicBlocked(true);
              });
          } else {
            setBgMusicPlaying(false);
            setBgMusicBlocked(false);
          }
        }
      } else {
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
        setBgMusicPlaying(false);
        setBgMusicBlocked(false);
        if (bgMusicEnabled && hostWin?.__bgMusicPlay) {
          const status = hostWin.__bgMusicPlay(bgMusicVolume);
          if (status) {
            setBgMusicPlaying(status.playing);
            setBgMusicBlocked(status.blocked);
          }
        }
      }

      toast(`selected ${nextTrack.label}`);
    },
    [bgMusicEnabled, bgMusicTrack, bgMusicVolume, toast]
  );

  const navigate = useCallback(
    (page: string, title: string, query = '') => {
      if (page === 'suggest-website') {
        setSuggestDraft({
          mode: 'edit',
          targetPageId: 'whole-website',
          targetPageTitle: 'whole website',
          originalContent: '',
        });
        return;
      }

      setTabs((prev) =>
        prev.map((t, idx) => {
          if (idx !== activeIndex) return t;
          const nextHistory = t.history.slice(0, t.index + 1);
          nextHistory.push({ page, title, query });
          return {
            ...t,
            page,
            title,
            query,
            history: nextHistory,
            index: nextHistory.length - 1,
          };
        })
      );

      if (page !== 'home') {
        setHistoryLog((prev) => [{ title, page, query, date: Date.now() }, ...prev].slice(0, 80));
      }

      if (mainRef.current) {
        mainRef.current.scrollTop = 0;
      }
    },
    [activeIndex]
  );

  const addTab = useCallback(() => {
    setTabs((prev) => {
      const next = [...prev, makeTab()];
      setActiveIndex(next.length - 1);
      return next;
    });
  }, []);

  const closeTab = useCallback(
    (id: string) => {
      setTabs((prev) => {
        if (prev.length === 1) {
          return [makeTab()];
        }
        const idx = prev.findIndex((t) => t.id === id);
        if (idx < 0) return prev;
        const next = prev.filter((t) => t.id !== id);
        setActiveIndex((curr) => (curr >= idx ? Math.max(0, curr - 1) : curr));
        return next;
      });
    },
    []
  );

  const goDirection = useCallback(
    (dir: -1 | 1) => {
      setTabs((prev) =>
        prev.map((t, idx) => {
          if (idx !== activeIndex) return t;
          const nextIndex = t.index + dir;
          if (nextIndex < 0 || nextIndex >= t.history.length) return t;
          const item = t.history[nextIndex];
          return {
            ...t,
            index: nextIndex,
            page: item.page,
            title: item.title,
            query: item.query,
          };
        })
      );
      if (mainRef.current) mainRef.current.scrollTop = 0;
    },
    [activeIndex]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't') {
        e.preventDefault();
        addTab();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        closeTab(currentTab.id);
      } else if (e.altKey && e.key === 'ArrowLeft') {
        goDirection(-1);
      } else if (e.altKey && e.key === 'ArrowRight') {
        goDirection(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [addTab, closeTab, currentTab.id, goDirection]);

  const activeBookmarks = user ? bookmarks : visitorBookmarks;
  const isBookmarked = activeBookmarks.some(
    (b) => b.page === currentTab.page && b.query === currentTab.query
  );

  const handleToggleBookmark = async () => {
    if (user) {
      try {
        const data = await apiFetch<{ bookmarked: boolean; bookmarks: BookmarkItem[] }>(
          '/api/bookmarks/toggle',
          {
            method: 'POST',
            body: JSON.stringify({
              page: currentTab.page,
              query: currentTab.query,
              title: currentTab.title,
            }),
          }
        );
        setBookmarks(data.bookmarks);
        toast(data.bookmarked ? 'page bookmarked' : 'bookmark removed');
      } catch (err) {
        toast((err as Error).message);
      }
      return;
    }

    setVisitorBookmarks((prev) => {
      const exists = prev.some((b) => b.page === currentTab.page && b.query === currentTab.query);
      if (exists) {
        toast('bookmark removed');
        return prev.filter((b) => !(b.page === currentTab.page && b.query === currentTab.query));
      }
      toast('page bookmarked (sign in to sync across sessions)');
      return [
        {
          id: `vb_${Date.now()}`,
          page: currentTab.page,
          query: currentTab.query,
          title: currentTab.title,
          createdAt: Date.now(),
        },
        ...prev,
      ];
    });
  };

  const handleMarkNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' });
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await apiFetch('/api/notifications/read-all', { method: 'POST' });
    } catch {
      // ignore
    }
  };

  const handleOpenNotification = (n: NotificationRecord) => {
    if (!n.targetPage) return;
    if (n.targetPage === 'johnno-mail') {
      navigate('johnno-mail', 'johnno mail', n.targetQuery || '');
    } else if (n.targetPage === 'admin') {
      navigate('admin', 'admin dashboard', n.targetQuery || '');
    } else if (n.targetPage === 'article' && n.targetQuery) {
      const p = pages.find((x) => x.id === n.targetQuery);
      navigate('article', p?.title || 'article', n.targetQuery);
    } else {
      navigate(n.targetPage, n.targetPage, n.targetQuery || '');
    }
  };

  const handleAuthSuccess = (payload: {
    token: string;
    user: UserPublic;
    bookmarks: BookmarkItem[];
    needsAdminSetup?: boolean;
  }) => {
    setStoredToken(payload.token);
    setUser(payload.user);
    setBookmarks(payload.bookmarks || []);
    if (typeof payload.needsAdminSetup === 'boolean') {
      setNeedsAdminSetup(payload.needsAdminSetup);
    } else if (payload.user.role === 'admin') {
      setNeedsAdminSetup(false);
    }
    void refreshNotificationsAndMail(payload.user);
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
    setBookmarks([]);
    setNotifications([]);
    toast('signed out');
    if (currentTab.page === 'admin') {
      navigate('home', 'home');
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  const renderPageContent = () => {
    switch (currentTab.page) {
      case 'home':
        return (
          <HomeView
            user={user}
            onSearch={(q) => navigate('search', `search: ${q}`, q)}
            onNavigate={navigate}
            onOpenProposePage={() =>
              setSuggestDraft({
                mode: 'new_page',
                targetPageId: 'new-page',
                targetPageTitle: 'new page',
                originalContent: '',
              })
            }
          />
        );
      case 'search':
        return (
          <SearchResultsView
            query={currentTab.query}
            pages={pages}
            onNavigate={navigate}
            onSuggestNewPage={(prefillTitle) =>
              setSuggestDraft({
                mode: 'new_page',
                targetPageId: 'new-page',
                targetPageTitle: 'new page',
                originalContent: '',
                prefillTitle,
              })
            }
          />
        );
      case 'physics':
      case 'chemistry':
        return <SubjectView subjectKey={currentTab.page} pages={pages} onNavigate={navigate} />;
      case 'subject':
        return <SubjectView subjectKey={currentTab.query} pages={pages} onNavigate={navigate} />;
      case 'section':
        return <SectionView encoded={currentTab.query} pages={pages} onNavigate={navigate} />;
      case 'math':
        return <MathView pages={pages} onNavigate={navigate} />;
      case 'encyclopedia':
        return (
          <EncyclopediaView
            pages={pages}
            onNavigate={navigate}
            onSuggestNewPage={() =>
              setSuggestDraft({
                mode: 'new_page',
                targetPageId: 'new-page',
                targetPageTitle: 'new page',
                originalContent: '',
              })
            }
          />
        );
      case 'article':
        return (
          <ArticleView
            articleId={currentTab.query}
            pages={pages}
            onNavigate={navigate}
            onSuggestEdit={(page) =>
              setSuggestDraft({
                mode: 'edit',
                targetPageId: page.id,
                targetPageTitle: page.title,
                originalContent: page.answer || page.short,
              })
            }
            onSuggestNewPage={() =>
              setSuggestDraft({
                mode: 'new_page',
                targetPageId: 'new-page',
                targetPageTitle: 'new page',
                originalContent: '',
              })
            }
          />
        );
      case 'periodic-table':
        return <PeriodicTableView onNavigate={navigate} />;
      case 'logic':
        return <LogicView pages={pages} onNavigate={navigate} />;
      case 'calculator':
        return <CalculatorView pages={pages} onNavigate={navigate} />;
      case 'electrics':
        return <ElectricsView pages={pages} onNavigate={navigate} />;
      case 'johnnowatch':
        return (
          <JohnnoWatchView
            user={user}
            onOpenAuth={() => setAuthModalMode('login')}
            onToast={toast}
          />
        );
      case 'johnno-mail':
        return (
          <JohnnoMailView
            user={user}
            initialConversationId={currentTab.query || undefined}
            onOpenAuth={() => setAuthModalMode('login')}
            onUnreadChange={() => void refreshNotificationsAndMail(user)}
            onToast={toast}
          />
        );
      case 'sjenaru-notebook':
        return <SjenaruNotebookView />;
      case 'games':
        return <GamesView initialGame={currentTab.query || undefined} />;
      case 'admin':
        return (
          <AdminDashboardView
            user={user}
            needsAdminSetup={needsAdminSetup}
            initialTab={currentTab.query || undefined}
            onAdminClaimed={handleAuthSuccess}
            onPagesUpdated={refreshPages}
            onNavigate={navigate}
            onToast={toast}
          />
        );
      case 'account':
        return (
          <AccountView
            user={user}
            needsAdminSetup={needsAdminSetup}
            bookmarksCount={activeBookmarks.length}
            historyCount={historyLog.length}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
            onAdminClaimed={handleAuthSuccess}
            onLogout={() => void handleLogout()}
            onNavigate={navigate}
            onToast={toast}
          />
        );
      case 'bookmarks':
        return (
          <BookmarksView
            user={user}
            bookmarks={activeBookmarks}
            onNavigate={navigate}
            onOpenAuth={() => setAuthModalMode('login')}
          />
        );
      case 'history':
        return (
          <HistoryView
            history={historyLog}
            onClear={() => {
              setHistoryLog([]);
              toast('history cleared');
            }}
            onNavigate={navigate}
          />
        );
      case 'settings':
        return (
          <SettingsView
            bgMusicEnabled={bgMusicEnabled}
            bgMusicPlaying={bgMusicPlaying}
            bgMusicBlocked={bgMusicBlocked}
            bgMusicVolume={bgMusicVolume}
            bgMusicTrack={bgMusicTrack}
            onToggleBgMusic={handleToggleBgMusic}
            onChangeBgMusicVolume={handleChangeBgMusicVolume}
            onSelectBgMusicTrack={handleSelectBgMusicTrack}
            onClearHistory={() => {
              setHistoryLog([]);
              toast('history cleared');
            }}
            onOpenProposePage={() =>
              setSuggestDraft({
                mode: 'new_page',
                targetPageId: 'new-page',
                targetPageTitle: 'new page',
                originalContent: '',
              })
            }
          />
        );
      case 'about':
        return <AboutView />;
      default:
        return (
          <HomeView
            user={user}
            onSearch={(q) => navigate('search', `search: ${q}`, q)}
            onNavigate={navigate}
            onOpenProposePage={() =>
              setSuggestDraft({
                mode: 'new_page',
                targetPageId: 'new-page',
                targetPageTitle: 'new page',
                originalContent: '',
              })
            }
          />
        );
    }
  };

  return (
    <div className="app">
      <BrowserHeader
        tabs={tabs}
        activeIndex={activeIndex}
        canGoBack={currentTab.index > 0}
        canGoForward={currentTab.index < currentTab.history.length - 1}
        isBookmarked={isBookmarked}
        unreadNotifications={unreadNotifications}
        menuOpen={menuOpen}
        notifOpen={notifOpen}
        onBack={() => goDirection(-1)}
        onForward={() => goDirection(1)}
        onSwitchTab={(i) => {
          setActiveIndex(i);
          if (mainRef.current) mainRef.current.scrollTop = 0;
        }}
        onCloseTab={closeTab}
        onNewTab={addTab}
        onToggleBookmark={() => void handleToggleBookmark()}
        onToggleNotifications={() => {
          setMenuOpen(false);
          setNotifOpen((prev) => !prev);
          if (user) void refreshNotificationsAndMail(user);
        }}
        onToggleMenu={() => {
          setNotifOpen(false);
          setMenuOpen((prev) => !prev);
        }}
      />

      <main
        ref={mainRef}
        className={`main ${currentTab.page === 'sjenaru-notebook' ? 'notebook-host' : ''} ${
          currentTab.page === 'johnnowatch' ? 'watch-host' : ''
        }`}
        tabIndex={-1}
      >
        {renderPageContent()}
      </main>

      {menuOpen && (
        <MenuPopover
          user={user}
          onNavigate={navigate}
          onOpenProposePage={() =>
            setSuggestDraft({
              mode: 'new_page',
              targetPageId: 'new-page',
              targetPageTitle: 'new page',
              originalContent: '',
            })
          }
          onOpenAuth={() => setAuthModalMode('login')}
          onClose={() => setMenuOpen(false)}
        />
      )}

      {notifOpen && (
        <NotificationPopover
          user={user}
          notifications={notifications}
          onMarkRead={(id) => void handleMarkNotificationRead(id)}
          onMarkAllRead={() => void handleMarkAllRead()}
          onOpenNotification={handleOpenNotification}
          onOpenAuth={() => setAuthModalMode('login')}
          onClose={() => setNotifOpen(false)}
        />
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          needsAdminSetup={needsAdminSetup}
          onClose={() => setAuthModalMode(null)}
          onSuccess={handleAuthSuccess}
          onToast={toast}
        />
      )}

      {suggestDraft && (
        <SuggestModal
          draft={suggestDraft}
          pages={pages}
          user={user}
          onClose={() => setSuggestDraft(null)}
          onSubmitted={() => {
            if (user) void refreshNotificationsAndMail(user);
          }}
          onToast={toast}
        />
      )}

      <audio
        ref={musicAudioRef}
        src="/assets/aistudio/Chromatic_Mallet_Arcade__mp3cut.net__192d0193.mp3"
        loop
        preload="auto"
        aria-hidden="true"
      />

      {shouldMountBgMusicHost && (
        <iframe
          ref={musicFrameRef}
          src={`/bg-music-host.html#song=${bgMusicSongHash}&loop=1`}
          title="background music player"
          allow="autoplay"
          aria-hidden="true"
          tabIndex={-1}
          style={{
            position: 'fixed',
            width: 1,
            height: 1,
            opacity: 0,
            pointerEvents: 'none',
            border: 0,
            left: -9999,
            top: -9999,
          }}
        />
      )}

      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
