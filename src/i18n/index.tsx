import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import en from './en.json';
import zhTW from './zhTW.json';
import zhCN from './zhCN.json';
import ja from './ja.json';
import { useLocation, useNavigate } from 'react-router-dom';

export const messages = { en, 'zh-TW': zhTW, 'zh-CN': zhCN, ja };
export type Language = keyof typeof messages;
type TranslationKey = keyof typeof en;
export const locales: Record<Language, { name: string; tag: string }> = {
  en: { name: 'English', tag: 'en' },
  'zh-TW': { name: '繁體中文', tag: 'zh-Hant' },
  'zh-CN': { name: '简体中文', tag: 'zh-Hans' },
  ja: { name: '日本語', tag: 'ja' },
};
const LANGUAGE_KEY = 'ig_friends_language';
export const home = (lang: Language) => lang === 'en' ? '/' : '/?lang=' + lang;
const isLanguage = (value: string | null): value is Language =>
  !!value && Object.hasOwn(messages, value);

interface I18nContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, values?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const SITE_URL = 'https://ig-friends-tracker.vercel.app';

function detectLanguage(): Language {
  const param = new URLSearchParams(window.location.search).get('lang');
  if (isLanguage(param)) return param;
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch { /* Storage may be unavailable. */ }
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith('ja')) return 'ja';
  if (/^zh-(cn|sg|hans)/.test(lang)) return 'zh-CN';
  return lang.startsWith('zh') ? 'zh-TW' : 'en';
}

export function I18nProvider({ children, initial }: { children: React.ReactNode; initial?: Language }) {
  const [language, setLanguageState] = useState<Language>(() => initial || detectLanguage());
  const location = useLocation();
  const navigate = useNavigate();
  const setLanguage = (next: Language) => {
    setLanguageState(next);
    try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* ignore */ }
    if (location.pathname === '/') navigate(home(next), { replace: true });
  };

  useEffect(() => {
    const strings = messages[language];
    const isPrivacy = location.pathname === '/privacy';
    const title = isPrivacy ? strings['privacy.title'] + ' · IG Friends Tracker' : strings['meta.title'];
    const description = strings[isPrivacy ? 'privacy.whatBody' : 'meta.description'];
    document.documentElement.lang = locales[language].tag;
    document.title = title;
    const param = new URLSearchParams(location.search).get('lang');
    const url = SITE_URL + (isPrivacy ? '/privacy' : home(isLanguage(param) ? param : 'en'));
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(el => el.setAttribute('content', title));
    document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(el => el.setAttribute('content', description));
  }, [language, location.pathname, location.search]);

  const value = useMemo<I18nContextValue>(() => ({
    language,
    setLanguage,
    t: (key, values) => {
      let result = messages[language][key];
      if (values) {
        Object.entries(values).forEach(([name, value]) => {
          result = result.replaceAll(`{${name}}`, String(value));
        });
      }
      return result;
    },
  }), [language, location.pathname, navigate]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = (): I18nContextValue => {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
};
