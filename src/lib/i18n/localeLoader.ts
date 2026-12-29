'use client';

import { useEffect, useState } from 'react';
import arLocale from '@/locales/ar.json';
import type {
  LanguageCode,
  LanguageOption,
  LocaleDictionary,
} from '@/types/umrah';
import { useUmrahStore } from '@/store/useUmrahStore';

export type PartialLocaleDictionary = {
  [K in keyof LocaleDictionary]?: Partial<LocaleDictionary[K]>;
};

export type LocaleLoaderFn = () => Promise<
  PartialLocaleDictionary | { default: PartialLocaleDictionary }
>;

export const DEFAULT_LOCALE: LocaleDictionary = arLocale as LocaleDictionary;

const CORE_LANGUAGES: LanguageOption[] = [
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' },
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', dir: 'ltr' },
  { code: 'ms', nativeName: 'Bahasa Melayu', englishName: 'Malay', dir: 'ltr' },
  { code: 'fa', nativeName: 'فارسی', englishName: 'Persian', dir: 'rtl' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
  { code: 'ha', nativeName: 'Hausa', englishName: 'Hausa', dir: 'ltr' },
  { code: 'sw', nativeName: 'Kiswahili', englishName: 'Swahili', dir: 'ltr' },
];

const RTL_CODES = new Set<string>(['ar', 'ur', 'fa', 'ps', 'ku', 'dv', 'sd']);

const LOCALE_LOADERS: Record<string, LocaleLoaderFn> = {
  ar: async () => DEFAULT_LOCALE,
  en: () => import('@/locales/en.json'),
  fr: () => import('@/locales/fr.json'),
  ur: () => import('@/locales/ur.json'),
  id: () => import('@/locales/id.json'),
  tr: () => import('@/locales/tr.json'),
  ms: () => import('@/locales/ms.json'),
  fa: () => import('@/locales/fa.json'),
  bn: () => import('@/locales/bn.json'),
  es: () => import('@/locales/es.json'),
  de: () => import('@/locales/de.json'),
  ru: () => import('@/locales/ru.json'),
  zh: () => import('@/locales/zh.json'),
  ha: () => import('@/locales/ha.json'),
  sw: () => import('@/locales/sw.json'),
};

const EXTRA_LANGUAGES: LanguageOption[] = [];
const localeCache = new Map<string, LocaleDictionary>([['ar', DEFAULT_LOCALE]]);
const pendingLoads = new Map<string, Promise<LocaleDictionary>>();

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMergeWithFallback<T>(fallback: T, override: unknown): T {
  if (!isPlainObject(fallback) || !isPlainObject(override)) {
    return (override !== undefined ? override : fallback) as T;
  }
  const result: Record<string, unknown> = { ...fallback };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val === undefined) continue;
    if (isPlainObject(fallback[key]) && isPlainObject(val)) {
      result[key] = deepMergeWithFallback(fallback[key], val);
    } else {
      result[key] = val;
    }
  }
  return result as T;
}

export function getRegisteredLanguages(): LanguageOption[] {
  return [...CORE_LANGUAGES, ...EXTRA_LANGUAGES];
}

export function getDirectionForLanguage(code: LanguageCode): 'rtl' | 'ltr' {
  const registered = getRegisteredLanguages().find((l) => l.code === code);
  if (registered) return registered.dir;
  return RTL_CODES.has(code) ? 'rtl' : 'ltr';
}

/**
 * Extensible plugin hook for registering additional community locales
 * without bloating the initial bundle.
 */
export function registerLocale(
  option: LanguageOption,
  loader: LocaleLoaderFn
): void {
  if (option.dir === 'rtl') {
    RTL_CODES.add(option.code);
  }
  LOCALE_LOADERS[option.code] = loader;
  if (
    !CORE_LANGUAGES.some((l) => l.code === option.code) &&
    !EXTRA_LANGUAGES.some((l) => l.code === option.code)
  ) {
    EXTRA_LANGUAGES.push(option);
  }
  localeCache.delete(option.code);
}

export function getCachedLocale(code: LanguageCode): LocaleDictionary {
  return localeCache.get(code) ?? DEFAULT_LOCALE;
}

export async function loadLocaleDictionary(
  code: LanguageCode
): Promise<LocaleDictionary> {
  const cached = localeCache.get(code);
  if (cached) return cached;

  const inflight = pendingLoads.get(code);
  if (inflight) return inflight;

  const loader = LOCALE_LOADERS[code];
  if (!loader) {
    // Graceful fallback to English (if cached) or Arabic default
    if (code !== 'en' && LOCALE_LOADERS.en) {
      return loadLocaleDictionary('en');
    }
    return DEFAULT_LOCALE;
  }

  const promise = (async () => {
    try {
      const mod = await loader();
      const raw =
        mod && typeof mod === 'object' && 'default' in mod
          ? mod.default
          : mod;
      const merged = deepMergeWithFallback(DEFAULT_LOCALE, raw);
      localeCache.set(code, merged);
      return merged;
    } catch {
      return localeCache.get('en') ?? DEFAULT_LOCALE;
    } finally {
      pendingLoads.delete(code);
    }
  })();

  pendingLoads.set(code, promise);
  return promise;
}

export function useLocale(): {
  locale: LocaleDictionary;
  language: LanguageCode;
  dir: 'rtl' | 'ltr';
  isLoadingLocale: boolean;
} {
  const language = useUmrahStore((s) => s.language);
  const [loadedPair, setLoadedPair] = useState<{
    code: LanguageCode;
    dict: LocaleDictionary;
  }>(() => ({
    code: language,
    dict: getCachedLocale(language),
  }));

  useEffect(() => {
    if (localeCache.has(language)) {
      return;
    }

    let active = true;
    loadLocaleDictionary(language).then((dict) => {
      if (active) {
        setLoadedPair({ code: language, dict });
      }
    });

    return () => {
      active = false;
    };
  }, [language]);

  const activeDict =
    loadedPair.code === language ? loadedPair.dict : getCachedLocale(language);

  return {
    locale: activeDict,
    language,
    dir: getDirectionForLanguage(language),
    isLoadingLocale: loadedPair.code !== language && !localeCache.has(language),
  };
}
