/**
 * Builds the pseudo-locale from the English catalog (S0-FR-012, NFR-005): each string gets accented
 * letters, brackets and padding, so it is about 30% longer and easy to spot. A string without the
 * brackets is one that skipped translation; a missing closing bracket means it was cut off.
 */
export type Catalog = { [key: string]: string | Catalog };

const ACCENTS: Record<string, string> = {
  A: 'Å',
  C: 'Ç',
  D: 'Ð',
  E: 'É',
  H: 'Ħ',
  I: 'Î',
  L: 'Ļ',
  N: 'Ñ',
  O: 'Ö',
  U: 'Û',
  W: 'Ŵ',
  Y: 'Ý',
  a: 'å',
  c: 'ç',
  d: 'ð',
  e: 'é',
  h: 'ħ',
  i: 'î',
  l: 'ļ',
  n: 'ñ',
  o: 'ö',
  r: 'ŕ',
  u: 'û',
  w: 'ŵ',
  y: 'ý',
};

// Matches i18next placeholders such as {{appName}}, which must stay untouched.
const PLACEHOLDER = /(\{\{[^}]*\}\})/;

export function pseudoText(text: string): string {
  const accented = text
    .split(PLACEHOLDER)
    .map((part) =>
      PLACEHOLDER.test(part) ? part : [...part].map((char) => ACCENTS[char] ?? char).join(''),
    )
    .join('');
  // The two brackets and the space count towards the extra length.
  const padding = '~'.repeat(Math.max(1, Math.ceil(text.length * 0.3) - 3));
  return `[${accented} ${padding}]`;
}

export function pseudoCatalog(catalog: Catalog): Catalog {
  return Object.fromEntries(
    Object.entries(catalog).map(([key, value]) => [
      key,
      typeof value === 'string' ? pseudoText(value) : pseudoCatalog(value),
    ]),
  );
}
