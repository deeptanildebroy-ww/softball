import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import {en} from './en';
import { sp } from './sp';

i18n
  .use(initReactI18next)
  .init({
    lng: 'en',
    compatibilityJSON: 'v4',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    resources: {
      en: { translation: en.translation },
      sp: { translation: sp.translation },
    },
  });

export default i18n;
