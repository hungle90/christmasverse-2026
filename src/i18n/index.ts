import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enLegacy from './locales/en.json';
import viLegacy from './locales/vi.json';
import enCommon from '../locales/en/common.json';
import enNav from '../locales/en/navigation.json';
import enHome from '../locales/en/homepage.json';
import enGames from '../locales/en/games.json';
import enInstructions from '../locales/en/instructions.json';
import enAchievements from '../locales/en/achievements.json';
import enCard from '../locales/en/greeting-card.json';
import enSettings from '../locales/en/settings.json';
import enErrors from '../locales/en/errors.json';
import viCommon from '../locales/vi/common.json';
import viNav from '../locales/vi/navigation.json';
import viHome from '../locales/vi/homepage.json';
import viGames from '../locales/vi/games.json';
import viInstructions from '../locales/vi/instructions.json';
import viAchievements from '../locales/vi/achievements.json';
import viCard from '../locales/vi/greeting-card.json';
import viSettings from '../locales/vi/settings.json';
import viErrors from '../locales/vi/errors.json';
import { useSettingsStore } from '../stores/useSettingsStore';

const enResource = {
  ...enLegacy,
  commonNs: enCommon,
  navigationNs: enNav,
  homepageNs: enHome,
  gamesNs: enGames,
  instructionsNs: enInstructions,
  achievementsNs: enAchievements,
  greetingCardNs: enCard,
  settingsNs: enSettings,
  errorsNs: enErrors,
};

const viResource = {
  ...viLegacy,
  commonNs: viCommon,
  navigationNs: viNav,
  homepageNs: viHome,
  gamesNs: viGames,
  instructionsNs: viInstructions,
  achievementsNs: viAchievements,
  greetingCardNs: viCard,
  settingsNs: viSettings,
  errorsNs: viErrors,
};

const initialLanguage = useSettingsStore.getState().language;

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enResource },
    vi: { translation: viResource },
  },
  lng: initialLanguage,
  fallbackLng: initialLanguage,
  interpolation: {
    escapeValue: false,
  },
});

useSettingsStore.subscribe((state, prevState) => {
  if (state.language !== prevState.language && i18n.language !== state.language) {
    i18n.changeLanguage(state.language).catch(() => {
      // Ignore language change errors.
    });
  }
});

export default i18n;
