// S0-FR-011, NFR-005, AC-088: device language, English fallback and the stored in-app choice.
import { availableLanguages, resolveLanguage } from '../src/i18n/language';

describe('start-up language (S0-FR-011, AC-088)', () => {
  // es-MX and es-AR both report the language code "es".
  it.each([
    ['es', 'es'],
    ['en', 'en'],
    ['fr', 'en'],
    [null, 'en'],
    [undefined, 'en'],
  ])('device language %s gives %s', (device, expected) => {
    expect(resolveLanguage(null, device, false)).toBe(expected);
  });

  it('a stored choice wins over the device language', () => {
    expect(resolveLanguage('en', 'es', false)).toBe('en');
    expect(resolveLanguage('es', 'en', false)).toBe('es');
  });

  it('ignores a stored value it does not know', () => {
    expect(resolveLanguage('de', 'es', false)).toBe('es');
  });

  it('honors pseudo only in development builds', () => {
    expect(resolveLanguage('pseudo', 'es', true)).toBe('pseudo');
    expect(resolveLanguage('pseudo', 'es', false)).toBe('es');
    expect(availableLanguages(false)).toEqual(['en', 'es']);
  });
});
