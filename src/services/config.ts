/**
 * Keys for the launch services. They come from EXPO_PUBLIC_* environment variables
 * (see .env.example and LAUNCH.md). Every service switches itself off when its key is missing,
 * so the app keeps working offline, in the web preview and in development.
 */
export const config = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  posthogKey: process.env.EXPO_PUBLIC_POSTHOG_KEY ?? '',
  posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://eu.i.posthog.com',
  revenuecatIos: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
  revenuecatAndroid: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
};
