// S0-FR-011, AC-088: the stored choice is applied when the app starts again.
import type Storage from 'expo-sqlite/kv-store';

import type * as I18nModule from '../src/i18n';

/** Loads the app's translation setup from scratch, as a fresh start of the app would. */
function startApp(stored: string | null): string {
  let language = '';
  jest.isolateModules(() => {
    const store = jest.requireActual<{ default: typeof Storage }>(
      '../__mocks__/expo-sqlite/kv-store',
    ).default;
    jest.doMock('expo-sqlite/kv-store', () => ({ __esModule: true, default: store }));
    if (stored !== null) {
      store.setItemSync('settings.language', stored);
    }
    language = jest.requireActual<typeof I18nModule>('../src/i18n').default.language;
  });
  return language;
}

describe('language at start-up (S0-FR-011, AC-088)', () => {
  it('uses the device language when nothing is stored', () => {
    // The Expo test setup reports an English device.
    expect(startApp(null)).toBe('en');
  });

  it('uses the stored choice over the device language', () => {
    expect(startApp('es')).toBe('es');
  });
});
