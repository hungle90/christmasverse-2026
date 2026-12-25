import type { SupportedLanguage } from '../sdk/types';

export const SUPPORTED_LOCALES: readonly SupportedLanguage[] = ['vi', 'en'] as const;

export function getLocaleFromPath(pathname: string): SupportedLanguage | null {
  const match = pathname.match(/^\/(vi|en)(?:\/|$)/);
  if (!match) return null;
  return match[1] as SupportedLanguage;
}

export function stripLocalePrefix(pathname: string): string {
  const stripped = pathname.replace(/^\/(vi|en)(?=\/|$)/, '');
  return stripped === '' ? '/' : stripped;
}

export function localizePath(path: string, locale: SupportedLanguage): string {
  const clean = stripLocalePrefix(path.startsWith('/') ? path : `/${path}`);
  if (clean === '/') return `/${locale}/`;
  return `/${locale}${clean}`;
}

export function switchLocalePath(
  pathname: string,
  search: string,
  nextLocale: SupportedLanguage,
): string {
  return `${localizePath(pathname, nextLocale)}${search}`;
}

export function detectPreferredLocale(
  pathname: string,
  storedLanguage?: SupportedLanguage | null,
): SupportedLanguage {
  // 1. Explicit locale in URL
  const fromUrl = getLocaleFromPath(pathname);
  if (fromUrl) return fromUrl;

  // 2. Previously selected language
  if (storedLanguage === 'vi' || storedLanguage === 'en') {
    return storedLanguage;
  }

  // 3. Browser preferred language
  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('vi')) {
    return 'vi';
  }

  // 4. English fallback
  return 'en';
}
