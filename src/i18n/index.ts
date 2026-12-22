// Must stay first: Hermes has no Intl.PluralRules, which i18next needs for plurals (research R8).
import 'intl-pluralrules';

import { getLocales } from 'expo-localization';
import Storage from 'expo-sqlite/kv-store';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import es from './es.json';
import { availableLanguages, type Language, resolveLanguage } from './language';
import { pseudoCatalog } from './pseudo';

/** Where the in-app language choice is kept on the device (data-model.md "Language preference"). */
export const LANGUAGE_KEY = 'settings.language';

export const languages = availableLanguages(__DEV__);

function readStoredLanguage(): string | null {
  try {
    return Storage.getItemSync(LANGUAGE_KEY);
  } catch {
    // A storage problem must not stop the app from opening; the device language is used instead.
    return null;
  }
}

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    es: { translation: es },
    ...(__DEV__ ? { pseudo: { translation: pseudoCatalog(en) } } : {}),
  },
  lng: resolveLanguage(readStoredLanguage(), getLocales()[0]?.languageCode, __DEV__),
  fallbackLng: 'en',
  // React already escapes text.
  interpolation: { escapeValue: false },
  // The catalogs are bundled, so initialise before the first render.
  initAsync: false,
});

/** Applies the language at once and remembers it for the next start. */
export function setLanguage(language: Language): void {
  void i18n.changeLanguage(language);
  try {
    Storage.setItemSync(LANGUAGE_KEY, language);
  } catch {
    // The choice still applies until the app closes.
  }
}

export default i18n;
