import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type BrowserLanguage = 'en' | 'sj';

const LANGUAGE_STORAGE_KEY = 'john_browser_language';

const TRANSLATIONS = {
  // Header & Browser Chrome
  'nav.back': { en: 'back', sj: 'je-spempton' },
  'nav.forward': { en: 'forward', sj: 'spempton' },
  'nav.newTab': { en: 'new tab', sj: 'un-krantperae' },
  'nav.bookmark': { en: 'bookmark this page', sj: 'sa-pjentkorka' },
  'nav.notifications': { en: 'notifications', sj: 'skampter-kremptano' },
  'nav.menu': { en: 'menu', sj: 'makramptaro' },
  'nav.closeTab': { en: 'close tab', sj: 'je-krantperae' },
  'header.johnDate': { en: 'john date', sj: 'jon-da' },

  // Menu Popover
  'menu.signInCreate': { en: 'sign in / create account', sj: 'drampkoska / ka-krampseni' },
  'menu.accountUser': { en: 'account: {user}', sj: 'krampseni: {user}' },
  'menu.bookmarks': { en: 'bookmarks', sj: 'sa-pjentkoro' },
  'menu.history': { en: 'history', sj: 'pjentkorda' },
  'menu.proposePage': { en: 'propose new page', sj: 'kramptoska drempsane' },
  'menu.adminDashboard': { en: 'admin dashboard', sj: 'jon-vel makramptaro' },
  'menu.language': { en: 'language: english ↔ sjenaru', sj: 'skamptero: sjenaru ↔ enkrisa' },
  'menu.settings': { en: 'settings', sj: 'makramptaro' },
  'menu.about': { en: 'about', sj: 'to-skamptero' },

  // Notifications
  'notif.title': { en: 'notification centre', sj: 'skampter-kremptano prandkere' },
  'notif.unreadCount': { en: '{count} unread', sj: '{count} je-pjentkorda' },
  'notif.markAllRead': { en: 'mark all read', sj: 'pjentkorka sa' },
  'notif.signInPrompt': {
    en: 'sign in to receive johnno mail alerts, suggestion status updates, and personal account notifications.',
    sj: 'drampkoska tu skampter-kremptanoum, jon-kremptano-su, tu-krampsen-du drempsane.',
  },
  'notif.signInBtn': { en: 'sign in or create account', sj: 'drampkoska / ka-krampseni' },
  'notif.empty': {
    en: 'no notifications in this category yet.',
    sj: 'nothing skampter-kremptano ta.',
  },
  'notif.unreadTag': { en: ' · unread', sj: ' · je-pjentkorda' },
  'notif.cat.all': { en: 'all', sj: 'sa' },
  'notif.cat.admin': { en: 'admin', sj: 'jon-vel' },
  'notif.cat.messages': { en: 'messages', sj: 'kremptano' },
  'notif.cat.suggestions': { en: 'suggestions', sj: 'kramptos' },
  'notif.cat.account': { en: 'account', sj: 'krampseni' },

  // Home View
  'home.tagline': { en: 'ask it anything!', sj: 'skampterka to-ta!' },
  'home.searchPlaceholder': { en: "search john's library...", sj: 'skampterka jon-drempsane...' },
  'home.footerNote': {
    en: 'community suggestions are reviewed by main john before publishing.',
    sj: 'ĉrondperpa jon-vel kramptos krampsen-ir prandkere-ta.',
  },
  'home.proposeBtn': { en: 'propose a new page', sj: 'kramptoska drempsane' },
  'home.suggestSiteBtn': { en: 'suggest website change', sj: 'kramptoska jon-prandkere' },
  'home.adminBtn': { en: 'admin dashboard', sj: 'jon-vel makramptaro' },

  // Shortcuts
  'shortcut.physics': { en: 'physics', sj: 'trentkero' },
  'shortcut.chemistry': { en: 'chemistry', sj: 'djemtkero' },
  'shortcut.mathematics': { en: 'mathematics', sj: 'mentkoro' },
  'shortcut.logic': { en: 'logic', sj: 'ĉrantkero' },
  'shortcut.calculator': { en: 'calculator', sj: 'kontsaro' },
  'shortcut.encyclopedia': { en: 'encyclopedia', sj: 'vel-drempsane' },
  'shortcut.johnnowatch': { en: 'johnnowatch', sj: 'jon-ĉrondpero' },
  'shortcut.johnnoMail': { en: 'johnno mail', sj: 'jon-kremptano' },
  'shortcut.sjenaruNotebook': { en: 'sjenaru notebook', sj: 'sjenaru drempsane' },
  'shortcut.electrics': { en: 'electrics', sj: 'tramptaro' },
  'shortcut.electricsMeta': {
    en: 'dc/ac · transformers · machines · switchgear',
    sj: 'tramptar · ka-spempton · pjentkor · krantperae',
  },
  'shortcut.games': { en: 'games', sj: 'bramptoro' },
  'shortcut.gamesMeta': {
    en: 'tetris · arcade breaker · 3d golf',
    sj: 'bramptora · brantpona · tre-kor',
  },

  // Search & Library
  'search.label': { en: 'search', sj: 'skampter' },
  'search.answer': { en: 'answer', sj: 'skampter-pa' },
  'search.summary': { en: 'summary', sj: 'drempsan-o' },
  'search.openFull': { en: 'open full notes', sj: 'spemptonka drempsane' },
  'search.learnMore': { en: 'learn more', sj: 'pjentkorka sa' },
  'search.related': { en: 'related pages', sj: 'kremptosu drempsan' },
  'search.none': {
    en: 'no direct entry found for "{query}" yet. explore a subject below or propose a new page for john to review.',
    sj: 'nothing drempsane "{query}"-ta. spemptonka subject-ta, o kramptoska drempsane jon-vel-um.',
  },
  'search.proposeFor': { en: 'propose page for "{query}"', sj: 'kramptoska "{query}"' },
  'subject.eyebrow': { en: 'subject library', sj: 'drempsane-prandkere' },
  'subject.articlesIn': { en: 'articles in {title} ({count})', sj: 'drempsan {title}-ta ({count})' },
  'subject.filterPlaceholder': { en: 'filter {title} articles...', sj: 'skampterka {title} drempsan...' },
  'subject.exploreSubset': { en: 'explore subset ({count} articles) →', sj: 'pjentkorka ({count} drempsan) →' },
  'subject.exploreSection': { en: 'explore section →', sj: 'spemptonka →' },
  'encyc.eyebrow': { en: 'reference collection', sj: 'vel-drempsane' },
  'encyc.title': { en: 'encyclopedia', sj: 'vel-drempsane' },
  'encyc.subtitle': {
    en: 'browse official topics, questions, and community-approved pages.',
    sj: 'pjentkorka jon-vel drempsan, skampterĉe, krampsen-ir kramptos.',
  },
  'encyc.findPlaceholder': { en: 'find an article...', sj: 'skampterka drempsane...' },
  'encyc.none': { en: 'no matching entries yet.', sj: 'nothing drempsane ta.' },
  'article.suggestChange': { en: 'suggest a change', sj: 'kramptoska sa' },
  'article.notFound': {
    en: 'this page could not be found. it may have been archived by an administrator.',
    sj: 'nothing ĉrondperpa drempsane. spemptonda jon-vel-ko.',
  },

  // Settings View
  'settings.eyebrow': { en: 'preferences', sj: 'makramptaro' },
  'settings.title': { en: 'settings', sj: 'makramptaro' },
  'settings.subtitle': {
    en: 'manage browser language, preferences, background music, and local history.',
    sj: 'makramptaroka skamptero, marimpto, pjentkorda jon-drempsane-ta.',
  },
  'settings.languageTitle': { en: 'language', sj: 'skamptero' },
  'settings.languageDesc': {
    en: 'switch the browser language between english and sjenaru only.',
    sj: 'ka-spemptonka jon-drempsane skamptero enkrisa-ta sjenaru-um o je-spempton.',
  },
  'settings.languageLabel': { en: 'browser language (english ↔ sjenaru)', sj: 'skamptero (enkrisa ↔ sjenaru)' },
  'settings.langEnglish': { en: 'english', sj: 'enkrisa (english)' },
  'settings.langSjenaru': { en: 'sjenaru', sj: 'sjenaru' },
  'settings.switchToSjenaru': { en: 'switch to sjenaru', sj: 'spemptonka sjenaru-um' },
  'settings.switchToEnglish': { en: 'switch to english', sj: 'spemptonka enkrisa-um' },
  'settings.appearanceTitle': { en: 'appearance', sj: 'ĉrondpero' },
  'settings.appearanceDesc': {
    en: 'the john browser palette preserves chartreuse, lime, charcoal, and light cream surfaces across every built-in app.',
    sj: 'ĉrondperpa jon-drempsane makramptaro prandkere-ta.',
  },
  'settings.musicTitle': { en: 'background music', sj: 'marimpto' },
  'settings.musicTrackLabel': { en: 'background music track', sj: 'marimpto-un / to' },
  'settings.musicOn': { en: 'background music: on', sj: 'marimpto: drampkos' },
  'settings.musicOff': { en: 'background music: off', sj: 'marimpto: nothing' },
  'settings.volume': { en: 'volume', sj: 'vel-marimpto' },
  'settings.historyTitle': { en: 'history and contributions', sj: 'pjentkorda & kramptos' },
  'settings.historyDesc': {
    en: 'your account, bookmarks, messages, and suggestions are synced on the server. local browsing history can be cleared anytime.',
    sj: 'tu-krampseni, sa-pjentkoro, kremptano, kramptos drampkos server-ta. je-pjentkorda pjentkorda.',
  },
  'settings.clearHistory': { en: 'clear browsing history', sj: 'je-pjentkorka pjentkorda' },

  // Account, Bookmarks, History, About, Auth
  'account.eyebrow': { en: 'profile', sj: 'krampseni' },
  'account.title': { en: 'account', sj: 'krampseni' },
  'account.subtitle': {
    en: 'manage your john browser account, saved items, and submitted community suggestions.',
    sj: 'makramptaroka tu-krampseni, sa-pjentkoro, kramptos.',
  },
  'account.current': { en: 'current account', sj: 'krampseni-pa' },
  'account.savedData': { en: 'saved data', sj: 'sa-pjentkoro' },
  'account.visitor': { en: 'visitor', sj: 'drampkos-krampseni' },
  'account.visitorDesc': {
    en: 'browsing public pages without signing in.',
    sj: 'pjentkor drempsane nothing krampsen-ko.',
  },
  'account.signIn': { en: 'sign in', sj: 'drampkoska' },
  'account.create': { en: 'create account', sj: 'ka-krampseni' },
  'account.signOut': { en: 'sign out', sj: 'je-drampkoska' },
  'account.openBookmarks': { en: 'open bookmarks', sj: 'spemptonka sa-pjentkoro' },
  'account.openMail': { en: 'open johnno mail', sj: 'spemptonka jon-kremptano' },
  'account.mySuggestions': { en: 'my submitted suggestions', sj: 'mi-du kramptos' },
  'bookmarks.eyebrow': { en: 'saved pages', sj: 'sa-pjentkoro drempsan' },
  'bookmarks.title': { en: 'bookmarks', sj: 'sa-pjentkoro' },
  'bookmarks.empty': {
    en: 'no bookmarks saved yet. use the star icon in the top-right header to save a page.',
    sj: 'nothing sa-pjentkoro ta. kremptanka star drempsane-um.',
  },
  'history.eyebrow': { en: 'recent activity', sj: 'pjentkorda' },
  'history.title': { en: 'history', sj: 'pjentkorda' },
  'history.subtitle': { en: 'recent pages visited in this browser session.', sj: 'drempsan pjentkorda ta.' },
  'history.clear': { en: 'clear history', sj: 'je-pjentkorka' },
  'history.empty': { en: 'there is no browsing history yet.', sj: 'nothing pjentkorda ta.' },
  'about.eyebrow': { en: 'about', sj: 'to-skamptero' },
  'about.title': { en: 'john browser', sj: 'jon-drempsane' },

  // Electrics
  'electrics.eyebrow': { en: 'electrical engineering workbench', sj: 'tramptar makramptaro' },
  'electrics.title': { en: 'electrics', sj: 'tramptaro' },
  'electrics.subtitle': {
    en: 'interactive simulations for basic electrical engineering: dc circuits & coupled magnetics, ac phasors & 3-phase power, transformers, dc/induction machines, switchgear, earthing, and energy sizing.',
    sj: 'tramptar drempsane, dc/ac spempton, transformer, motor, earthing, sa-pjentkor how-it-works drempsan.',
  },
  'electrics.articlesTitle': {
    en: 'how everything in electrics works ({count})',
    sj: 'tramptar drempsan: pjentkor ({count})',
  },
  'electrics.filterPlaceholder': {
    en: 'search electrics articles (e.g. battery, diode, transistor, grid)...',
    sj: 'skampterka tramptar drempsane...',
  },

  // Common Apps Titles
  'app.math': { en: 'math', sj: 'mentkoro' },
  'app.logic': { en: 'logic', sj: 'ĉrantkero' },
  'app.calculator': { en: 'calculator', sj: 'kontsaro' },
  'app.periodicTable': { en: 'periodic table', sj: 'djemtkero drempsane' },
  'app.games': { en: 'games', sj: 'bramptoro' },
  'app.johnnoMail': { en: 'johnno mail', sj: 'jon-kremptano' },
  'app.johnnowatch': { en: 'johnnowatch', sj: 'jon-ĉrondpero' },
  'app.sjenaruNotebook': { en: 'sjenaru notebook', sj: 'sjenaru drempsane' },
  'app.adminDashboard': { en: 'admin dashboard', sj: 'jon-vel makramptaro' },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS;

const TAB_TITLE_MAP: Record<string, TranslationKey> = {
  home: 'nav.newTab',
  physics: 'shortcut.physics',
  chemistry: 'shortcut.chemistry',
  math: 'app.math',
  mathematics: 'shortcut.mathematics',
  logic: 'app.logic',
  calculator: 'app.calculator',
  encyclopedia: 'encyc.title',
  electrics: 'electrics.title',
  games: 'app.games',
  bookmarks: 'menu.bookmarks',
  history: 'menu.history',
  settings: 'menu.settings',
  account: 'account.title',
  about: 'menu.about',
  'admin dashboard': 'app.adminDashboard',
  'periodic table': 'app.periodicTable',
  johnnowatch: 'app.johnnowatch',
  'johnno mail': 'app.johnnoMail',
  'sjenaru notebook': 'app.sjenaruNotebook',
};

interface LanguageContextValue {
  lang: BrowserLanguage;
  setLang: (next: BrowserLanguage) => void;
  toggleLang: () => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  translateTabTitle: (title: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLang(): BrowserLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === 'sj' ? 'sj' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<BrowserLanguage>(readInitialLang);

  const setLang = useCallback((next: BrowserLanguage) => {
    // Strictly only 'en' (English) and 'sj' (Sjenaru) are permitted
    const normalized: BrowserLanguage = next === 'sj' ? 'sj' : 'en';
    setLangState(normalized);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'sj' : 'en');
  }, [lang, setLang]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'sj' ? 'art-x-sjenaru' : 'en';
    }
  }, [lang]);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => {
      const entry = TRANSLATIONS[key];
      let text: string = entry ? entry[lang] : key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [lang]
  );

  const translateTabTitle = useCallback(
    (title: string) => {
      if (lang === 'en') return title;
      const lower = title.toLowerCase().trim();
      if (lower === 'home') return 'prandkere';
      if (lower.startsWith('search: ')) {
        return `skampter: ${title.slice(8)}`;
      }
      const key = TAB_TITLE_MAP[lower];
      if (key) return TRANSLATIONS[key].sj;
      return title;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, translateTabTitle }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
