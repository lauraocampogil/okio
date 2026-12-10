import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { config } from './config';

/** The Supabase client, or null when no keys are set (then everything stays on the phone). */
export const supabase: SupabaseClient | null =
  config.supabaseUrl && config.supabaseAnonKey
    ? createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      })
    : null;

/**
 * Make sure there is a user. People start anonymously (no sign-up wall, so onboarding stays fast);
 * later they can link an email or Apple account to keep their progress across phones.
 * Returns the user id, or null when offline or not configured.
 */
export async function ensureUser(): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) return data.session.user.id;
    const { data: signed, error } = await supabase.auth.signInAnonymously();
    if (error) return null;
    return signed.user?.id ?? null;
  } catch {
    return null;
  }
}

/** Delete the account and all its data (required by the App Store and the GDPR). */
export async function deleteAccount(): Promise<boolean> {
  if (!supabase) return true;
  try {
    const { error } = await supabase.rpc('delete_me');
    if (error) return false;
    await supabase.auth.signOut();
    return true;
  } catch {
    return false;
  }
}
