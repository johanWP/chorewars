import Constants from 'expo-constants';

/**
 * The app's display name, read from the single value in app.config.ts (S0-FR-005).
 * Never hard-code the name anywhere else.
 */
function readAppName(): string {
  const name: unknown = Constants.expoConfig?.extra?.appName;
  if (typeof name !== 'string' || name.length === 0) {
    throw new Error('appName is missing from the app config (extra.appName in app.config.ts).');
  }
  return name;
}

export const appName = readAppName();
