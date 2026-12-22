// Typed translation keys (DL-28): using a key that is not in en.json is a TypeScript error.
import type en from './en.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof en };
  }
}
