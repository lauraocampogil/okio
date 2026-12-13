import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { supabase } from './supabase';

/**
 * Keeping your progress: sign in with Apple or Google.
 * Everyone starts anonymously (no sign-up wall). Signing in later creates or opens your real account;
 * the store then keeps whichever progress is further along (see `afterSignIn` in the store).
 *
 * Native sign-in gives an ID token that Supabase checks (signInWithIdToken), so no browser opens.
 * On the web the normal Supabase redirect is used.
 */
export type Provider = 'apple' | 'google';
export type Account = { email: string | null; provider: Provider | null };

const GOOGLE_WEB = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';
const GOOGLE_IOS = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

/** Which buttons to show on this phone. */
export async function availableProviders(): Promise<Provider[]> {
  if (!supabase) return [];
  if (Platform.OS === 'web') return ['apple', 'google'];
  const list: Provider[] = [];
  if (Platform.OS === 'ios' && (await AppleAuthentication.isAvailableAsync().catch(() => false))) list.push('apple');
  if (GOOGLE_WEB && (Platform.OS === 'android' || GOOGLE_IOS)) list.push('google');
  return list;
}

/** The account you are signed in with, or null while anonymous. */
export async function currentAccount(): Promise<Account | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  const u = data.user;
  if (!u || u.is_anonymous) return null;
  const provider = (u.app_metadata?.provider as Provider | undefined) ?? null;
  return { email: u.email ?? null, provider };
}

/** Returns 'ok', 'cancelled' or an error message in Spanish. */
export async function signIn(provider: Provider): Promise<'ok' | 'cancelled' | string> {
  if (!supabase) return 'El servidor no está configurado.';
  try {
    if (Platform.OS === 'web') {
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
      return error ? error.message : 'ok';
    }
    if (provider === 'apple') {
      const cred = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });
      if (!cred.identityToken) return 'Apple no ha devuelto los datos. Prueba otra vez.';
      const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken });
      return error ? error.message : 'ok';
    }
    // google: loaded only here, so builds without Google configured never touch the native module
    const { GoogleSignin, isSuccessResponse } = await import('@react-native-google-signin/google-signin');
    GoogleSignin.configure({ webClientId: GOOGLE_WEB, iosClientId: GOOGLE_IOS || undefined });
    if (Platform.OS === 'android') await GoogleSignin.hasPlayServices();
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) return 'cancelled';
    if (!res.data.idToken) return 'Google no ha devuelto los datos. Prueba otra vez.';
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: res.data.idToken });
    return error ? error.message : 'ok';
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    if (code === 'ERR_REQUEST_CANCELED' || code === 'SIGN_IN_CANCELLED' || code === '-5' || code === '12501') return 'cancelled';
    return 'No se ha podido iniciar sesión. Prueba otra vez.';
  }
}

/** Sign out: the app goes back to a fresh anonymous account on next start. */
export async function signOut() {
  if (!supabase) return;
  if (Platform.OS !== 'web') {
    const { GoogleSignin } = await import('@react-native-google-signin/google-signin').catch(() => ({ GoogleSignin: null }));
    await GoogleSignin?.signOut().catch(() => {});
  }
  await supabase.auth.signOut();
}
