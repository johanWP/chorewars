// S0-FR-012, NFR-005, AC-089: the pseudo-locale makes strings about 30% longer and marks them.
import en from '../src/i18n/en.json';
import { type Catalog, pseudoCatalog, pseudoText } from '../src/i18n/pseudo';

function pairs(source: Catalog, pseudo: Catalog): [string, string][] {
  return Object.entries(source).flatMap(([key, value]) => {
    const other = pseudo[key];
    return typeof value === 'string'
      ? [[value, other as string] as [string, string]]
      : pairs(value, other as Catalog);
  });
}

describe('pseudo-locale (S0-FR-012, AC-089)', () => {
  it.each(pairs(en, pseudoCatalog(en)))('lengthens and marks "%s"', (source, pseudo) => {
    expect(pseudo.startsWith('[')).toBe(true);
    expect(pseudo.endsWith('~]')).toBe(true);
    expect(pseudo.length).toBeGreaterThanOrEqual(Math.ceil(source.length * 1.3));
    // "About 30%": very short strings get the minimum marking of four extra characters.
    expect(pseudo.length).toBeLessThanOrEqual(
      Math.max(Math.ceil(source.length * 1.3), source.length + 4),
    );
  });

  it('accents letters and keeps placeholders intact', () => {
    expect(pseudoText('Hello {{appName}}')).toContain('Ħéļļö {{appName}}');
  });
});
