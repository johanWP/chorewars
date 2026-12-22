// S0-FR-014, NFR-005, AC-088: a key missing from one language must fail the build.
import en from '../src/i18n/en.json';
import es from '../src/i18n/es.json';
import type { Catalog } from '../src/i18n/pseudo';

function keys(catalog: Catalog, prefix = ''): string[] {
  return Object.entries(catalog)
    .flatMap(([key, value]) =>
      typeof value === 'string' ? [`${prefix}${key}`] : keys(value, `${prefix}${key}.`),
    )
    .sort();
}

function values(catalog: Catalog): string[] {
  return Object.values(catalog).flatMap((value) =>
    typeof value === 'string' ? [value] : values(value),
  );
}

describe('translation catalogs (S0-FR-014, AC-088)', () => {
  it('Spanish has exactly the keys of English', () => {
    expect(keys(es)).toEqual(keys(en));
  });

  it('no string is empty', () => {
    for (const value of [...values(en), ...values(es)]) {
      expect(value.trim()).not.toBe('');
    }
  });
});
