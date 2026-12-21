// Slice 0 unit layer. Guards the app config against decisions that must not drift.
import appConfig, { APP_NAME } from '../app.config';
import packageJson from '../package.json';

const config = appConfig({ config: {} } as Parameters<typeof appConfig>[0]);

describe('app config', () => {
  it('uses one name value for the display name and for the app (S0-FR-005)', () => {
    expect(APP_NAME).toBe('ChoreWars');
    expect(config.name).toBe(APP_NAME);
    expect(config.extra?.appName).toBe(APP_NAME);
  });

  it('targets iOS and Android only, with no web section (PRD §1.2)', () => {
    expect(config.platforms).toEqual(['ios', 'android']);
    expect(config.web).toBeUndefined();
  });

  it('sets the Android minimum to API 26 (S0-FR-007, NFR-001)', () => {
    const plugin = config.plugins?.find(
      (p) => Array.isArray(p) && p[0] === 'expo-build-properties',
    );
    expect(plugin).toEqual(['expo-build-properties', { android: { minSdkVersion: 26 } }]);
  });

  it('declares no push, associated-domain or Sign in with Apple capability (S0-FR-006, DL-21)', () => {
    expect(config.ios?.associatedDomains).toBeUndefined();
    expect(config.ios?.usesAppleSignIn).toBeUndefined();
    expect(config.ios?.entitlements).toBeUndefined();
    const plugins = (config.plugins ?? []).map((p) => (Array.isArray(p) ? p[0] : p));
    expect(plugins).not.toContain('expo-notifications');
    expect(plugins).not.toContain('expo-apple-authentication');
  });

  it('has no over-the-air update client (S0-FR-003, DL-31)', () => {
    const all = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    } as Record<string, string>;
    expect(all['expo-updates']).toBeUndefined();
    expect(config.updates).toBeUndefined();
  });
});
