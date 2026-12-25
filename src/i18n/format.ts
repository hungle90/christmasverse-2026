import type { SupportedLanguage } from '../sdk/types';

export function getIntlLocale(lang: SupportedLanguage): string {
  return lang === 'vi' ? 'vi-VN' : 'en-GB';
}

export function formatNumber(value: number, lang: SupportedLanguage): string {
  return new Intl.NumberFormat(getIntlLocale(lang)).format(value);
}

export function formatDate(date: Date | string, lang: SupportedLanguage): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(getIntlLocale(lang), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}
