import type { LanguageCode } from '@/types/umrah';
import {
  getDirectionForLanguage,
  getRegisteredLanguages,
} from '@/lib/i18n/localeLoader';

export {
  DEFAULT_LOCALE,
  getCachedLocale,
  getDirectionForLanguage,
  getRegisteredLanguages,
  loadLocaleDictionary,
  registerLocale,
  useLocale,
} from '@/lib/i18n/localeLoader';

export const LANGUAGES = getRegisteredLanguages();

export function getDirection(lang: LanguageCode): 'rtl' | 'ltr' {
  return getDirectionForLanguage(lang);
}

export function formatLocalizedNumber(num: number, lang: LanguageCode): string {
  if (lang === 'ar') {
    return new Intl.NumberFormat('ar-EG').format(num);
  }
  if (lang === 'ur') {
    return new Intl.NumberFormat('ur-PK').format(num);
  }
  if (lang === 'fa') {
    return new Intl.NumberFormat('fa-IR').format(num);
  }
  if (lang === 'bn') {
    return new Intl.NumberFormat('bn-BD').format(num);
  }
  return String(num);
}

export function formatTemplate(template: string, n: string | number): string {
  return template.replace('{n}', String(n));
}

/**
 * Computes current hour in Makkah (Asia/Riyadh, UTC+3) to auto-sync Day/Night theme.
 * Daylight: 06:00 - 17:59 Makkah time; Night: 18:00 - 05:59 Makkah time.
 */
export function getMakkahTimeInfo(): {
  formattedTime: string;
  isDaylight: boolean;
} {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Riyadh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '12';
    const minStr = parts.find((p) => p.type === 'minute')?.value ?? '00';
    const hour = parseInt(hourStr, 10);
    return {
      formattedTime: `${hourStr}:${minStr}`,
      isDaylight: hour >= 6 && hour < 18,
    };
  } catch {
    return { formattedTime: '12:00', isDaylight: false };
  }
}

export function triggerHaptic(pattern: number | number[] = [35, 25, 35]): void {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}
