import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Settings, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { localizePath, stripLocalePrefix, switchLocalePath } from '../i18n/routing';
import { FestiveBackdrop } from './three/FestiveBackdrop';
import type { SupportedLanguage } from '../sdk/types';

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const muted = useSettingsStore((s) => s.muted);
  const setMuted = useSettingsStore((s) => s.setMuted);

  const isWorldRoute = stripLocalePrefix(pathname) === '/';

  const handleSelectLocale = (next: SupportedLanguage) => {
    setLanguage(next);
    navigate(switchLocalePath(pathname, search, next), { replace: true });
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      {!isWorldRoute && <FestiveBackdrop />}

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#061118]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <Link
            to={localizePath('/', language)}
            className="flex items-center gap-2 text-white transition hover:opacity-90"
            aria-label={t('app.name')}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300/25 to-emerald-400/20 text-amber-300 ring-1 ring-amber-300/35">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="hidden font-display text-base font-semibold tracking-tight sm:inline sm:text-lg">
              {t('app.name')}
            </span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-1.5" aria-label="Primary">
            <NavLink
              to={localizePath('/', language)}
              end
              className={({ isActive }) =>
                `rounded-full px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                  isActive ? 'bg-white/12 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {t('navigationNs.home')}
            </NavLink>
            <NavLink
              to={localizePath('/experiences', language)}
              className={({ isActive }) =>
                `hidden rounded-full px-3 py-1.5 text-sm font-medium transition md:inline-block ${
                  isActive ? 'bg-white/12 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {t('navigationNs.games')}
            </NavLink>
            <NavLink
              to={localizePath('/greeting-card', language)}
              className={({ isActive }) =>
                `rounded-full px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                  isActive ? 'bg-white/12 text-amber-200' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {t('navigationNs.createCard')}
            </NavLink>
            <NavLink
              to={localizePath('/collection', language)}
              className={({ isActive }) =>
                `hidden rounded-full px-3 py-1.5 text-sm font-medium transition sm:inline-block ${
                  isActive ? 'bg-white/12 text-teal-200' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {t('navigationNs.collection')}
            </NavLink>
            <NavLink
              to={localizePath('/settings', language)}
              aria-label={t('navigationNs.settings')}
              className={({ isActive }) =>
                `inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                  isActive ? 'bg-white/12 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Settings className="h-4 w-4" />
            </NavLink>

            {/* Flag Language Switcher */}
            <div
              className="ml-1 inline-flex items-center rounded-full border border-white/15 bg-black/35 p-0.5"
              role="group"
              aria-label={t('settingsNs.languageTitle')}
            >
              <button
                type="button"
                aria-pressed={language === 'vi'}
                aria-label={t('navigationNs.switchToVi')}
                onClick={() => handleSelectLocale('vi')}
                className={`rounded-full px-2 py-1 text-[11px] font-semibold transition ${
                  language === 'vi'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                🇻🇳 VI
              </button>
              <button
                type="button"
                aria-pressed={language === 'en'}
                aria-label={t('navigationNs.switchToEn')}
                onClick={() => handleSelectLocale('en')}
                className={`rounded-full px-2 py-1 text-[11px] font-semibold transition ${
                  language === 'en'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                🇬🇧 EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMuted(!muted)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/5 text-slate-200 transition hover:bg-white/10"
              aria-label={muted ? t('settings.audio.unmute') : t('settings.audio.mute')}
              title={muted ? t('settings.audio.unmute') : t('settings.audio.mute')}
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-rose-300" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-300" />
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-white/10 bg-[#050e14]/70 py-6 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-slate-400 sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>{t('footer.credit')}</p>
          <p>{t('footer.privacy')}</p>
        </div>
      </footer>
    </div>
  );
}
