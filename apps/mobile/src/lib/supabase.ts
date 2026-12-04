// Thin Supabase client & Edge Function bridge.
// Operates cleanly offline/unconfigured when EXPO_PUBLIC_SUPABASE_URL is not yet provisioned.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/** Silently restores or starts an anonymous guest session when Supabase is configured. */
export async function ensureGuestSession(): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user?.id) return data.session.user.id;
    const { data: anon } = await supabase.auth.signInAnonymously();
    return anon.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function invokeEdgeFunction<T>(name: string, body: Record<string, unknown>): Promise<T | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.functions.invoke<T>(name, { body });
    if (error) return null;
    return data ?? null;
  } catch {
    return null;
  }
}
