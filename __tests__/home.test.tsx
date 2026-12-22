// Slice 0 unit layer (S0-FR-020). Covers S0-FR-005: the screen shows the name from the one config value.
// Also S0-FR-011 and S0-FR-013 (NFR-005, AC-088): a translated greeting and the in-app override.
import { fireEvent, render, screen } from '@testing-library/react-native';
import Storage from 'expo-sqlite/kv-store';

import { APP_NAME } from '../app.config';
import HomeScreen from '../src/app/index';
import i18n, { LANGUAGE_KEY } from '../src/i18n';

// Use the real app config (not a hand-written copy) as the source of the name that Expo Constants returns.
jest.mock('expo-constants', () => {
  const { default: makeConfig } =
    jest.requireActual<typeof import('../app.config')>('../app.config');
  const config = makeConfig({ config: {} } as Parameters<typeof makeConfig>[0]);
  return { __esModule: true, default: { expoConfig: config } };
});

describe('home screen (S0-FR-005)', () => {
  it('shows the app name from app.config.ts', async () => {
    await render(<HomeScreen />);
    expect(screen.getByText(APP_NAME)).toBeOnTheScreen();
  });
});

describe('language control (S0-FR-011, S0-FR-013, AC-088)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('switches the greeting to Spanish and remembers the choice', async () => {
    await render(<HomeScreen />);
    expect(screen.getByText(`Welcome to ${APP_NAME}`)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Español' }));

    expect(screen.getByText(`Te damos la bienvenida a ${APP_NAME}`)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Español' })).toBeSelected();
    expect(Storage.getItemSync(LANGUAGE_KEY)).toBe('es');
  });
});
