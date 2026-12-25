import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layout } from './components/Layout';
import { GlobalErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { ExperiencesDirectoryPage } from './pages/ExperiencesDirectoryPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { GreetingCardPage } from './pages/GreetingCardPage';
import { CollectionPage } from './pages/CollectionPage';
import { SettingsPage } from './pages/SettingsPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { detectRendererCapabilities } from './sdk/renderer';
import { useSettingsStore } from './stores/useSettingsStore';
import { detectPreferredLocale, getLocaleFromPath, localizePath } from './i18n/routing';
import type { SupportedLanguage } from './sdk/types';

function RendererProbe() {
  const rendererPreference = useSettingsStore((s) => s.rendererPreference);
  const setDetectedRenderer = useSettingsStore((s) => s.setDetectedRenderer);

  useEffect(() => {
    let active = true;
    detectRendererCapabilities(rendererPreference).then((caps) => {
      if (active) {
        setDetectedRenderer(caps.activeBackend, caps.fallbackReason);
      }
    });
    return () => {
      active = false;
    };
  }, [rendererPreference, setDetectedRenderer]);

  return null;
}

function LocaleDocumentSync() {
  const { pathname, search } = useLocation();
  const { t } = useTranslation();
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const storedLang = useSettingsStore((s) => s.language);

  const urlLang = getLocaleFromPath(pathname);
  const activeLang: SupportedLanguage = urlLang ?? storedLang;

  useEffect(() => {
    if (urlLang && urlLang !== storedLang) {
      setLanguage(urlLang);
    }
  }, [urlLang, storedLang, setLanguage]);

  useEffect(() => {
    document.documentElement.lang = activeLang;
    document.title = `Christmasverse 2026 — ${t('homepageNs.title')}`;

    const setLink = (rel: string, href: string, hreflang?: string) => {
      const selector = hreflang
        ? `link[rel="${rel}"][hreflang="${hreflang}"]`
        : `link[rel="${rel}"]`;
      let el = document.head.querySelector(selector) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        if (hreflang) el.hreflang = hreflang;
        document.head.appendChild(el);
      }
      el.href = href;
    };

    const origin = window.location.origin;
    setLink('canonical', `${origin}${localizePath(pathname, activeLang)}${search}`);
    setLink('alternate', `${origin}${localizePath(pathname, 'vi')}${search}`, 'vi');
    setLink('alternate', `${origin}${localizePath(pathname, 'en')}${search}`, 'en');
    setLink('alternate', `${origin}${localizePath(pathname, 'en')}${search}`, 'x-default');

    let meta = document.head.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = t('homepageNs.metaDescription');
  }, [activeLang, pathname, search, t]);

  return null;
}

function LocaleGate() {
  const { lang } = useParams<{ lang: string }>();
  if (lang !== 'vi' && lang !== 'en') {
    const preferred = detectPreferredLocale('/', useSettingsStore.getState().language);
    return <Navigate to={`/${preferred}/`} replace />;
  }

  return (
    <Layout>
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="experiences" element={<ExperiencesDirectoryPage />} />
        <Route path="play/:id" element={<ExperiencePage />} />
        <Route path="experience/:slug" element={<ExperiencePage />} />
        <Route path="greeting-card" element={<GreetingCardPage />} />
        <Route path="collection" element={<CollectionPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

function LegacyRedirect() {
  const { pathname, search } = useLocation();
  const preferred = detectPreferredLocale(pathname, useSettingsStore.getState().language);
  return <Navigate to={`${localizePath(pathname, preferred)}${search}`} replace />;
}

export function App() {
  return (
    <GlobalErrorBoundary>
      <BrowserRouter>
        <RendererProbe />
        <LocaleDocumentSync />
        <Routes>
          <Route path="/:lang/*" element={<LocaleGate />} />
          <Route path="*" element={<LegacyRedirect />} />
        </Routes>
      </BrowserRouter>
    </GlobalErrorBoundary>
  );
}

export default App;
