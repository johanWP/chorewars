import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * The one place the app's display name is set (PRD §11, S0-FR-005).
 * "ChoreWars" is a placeholder name. Everything else reads it from here.
 */
export const APP_NAME = 'ChoreWars';

/**
 * Placeholder identifiers. They must be unique to the owner's Apple Personal Team,
 * and can change until store and domain setup in Slice 2.
 */
const IOS_BUNDLE_IDENTIFIER = 'com.johanwp.chorewars';
const ANDROID_PACKAGE = 'com.johanwp.chorewars';

// No push notifications, associated domains or Sign in with Apple in Slice 0 (DL-21, S0-FR-006).
// No `web` section: the app is iOS and Android only (PRD §1.2).
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: 'chorewars',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'chorewars',
  userInterfaceStyle: 'automatic',
  platforms: ['ios', 'android'],
  ios: {
    icon: './assets/expo.icon',
    bundleIdentifier: IOS_BUNDLE_IDENTIFIER,
  },
  android: {
    package: ANDROID_PACKAGE,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-localization',
    'expo-sqlite',
    // Android 8 (API 26) is the minimum in NFR-001; Expo SDK 58 alone allows API 24.
    ['expo-build-properties', { android: { minSdkVersion: 26 } }],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    appName: APP_NAME,
    eas: {
      projectId: 'a2aba78c-dcdb-4927-9fc7-724ffd3b466e',
    },
  },
  owner: 'johan-wp',
});
