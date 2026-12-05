import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import bn from './bn.json';

const SAVED_LANG_KEY = 'aquaguard_lang';

function getInitialLanguage(): 'en' | 'bn' {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem(SAVED_LANG_KEY);
  return saved === 'bn' ? 'bn' : 'en';
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    bn: { translation: bn },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SAVED_LANG_KEY, lng);
  }
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.language;
}

export default i18n;

