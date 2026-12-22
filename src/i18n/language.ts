/** Which language the app uses at start-up (contracts/i18n.md; S0-FR-011, NFR-005, AC-088). */
export type Language = 'en' | 'es' | 'pseudo';

/** The languages a build offers. The pseudo-locale exists only in development builds. */
export function availableLanguages(isDev: boolean): Language[] {
  return isDev ? ['en', 'es', 'pseudo'] : ['en', 'es'];
}

/**
 * The stored in-app choice wins if this build offers it. Otherwise the device language decides,
 * and anything that is not Spanish falls back to English.
 */
export function resolveLanguage(
  stored: string | null,
  deviceLanguageCode: string | null | undefined,
  isDev: boolean,
): Language {
  const override = availableLanguages(isDev).find((language) => language === stored);
  if (override) {
    return override;
  }
  return deviceLanguageCode === 'es' ? 'es' : 'en';
}
