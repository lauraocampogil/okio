import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * app.json plus the sign-in providers, switched on by environment variables so the app still builds
 * before the accounts exist:
 * - OKIO_APPLE_SIGNIN=1 adds Sign in with Apple. It needs a paid Apple Developer account:
 *   a free Apple ID (personal team) cannot sign an app with this capability.
 * - EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID (xxx.apps.googleusercontent.com) adds native Google sign-in.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const plugins = [...(config.plugins ?? [])];
  const apple = process.env.OKIO_APPLE_SIGNIN === '1';
  const googleIos = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';
  if (apple) plugins.push('expo-apple-authentication');
  if (googleIos) {
    const scheme = `com.googleusercontent.apps.${googleIos.replace('.apps.googleusercontent.com', '')}`;
    plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme: scheme }]);
  }
  return {
    ...config,
    name: config.name ?? 'Okio',
    slug: config.slug ?? 'okio',
    ios: { ...config.ios, usesAppleSignIn: apple },
    plugins,
  };
};
