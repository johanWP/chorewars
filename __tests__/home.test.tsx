// Slice 0 unit layer (S0-FR-020). Covers S0-FR-005: the screen shows the name from the one config value.
import { render, screen } from '@testing-library/react-native';

import { APP_NAME } from '../app.config';
import HomeScreen from '../src/app/index';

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
