import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

export function isSupabaseBrowserConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseBrowserClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) throw new Error('Supabase browser environment variables are missing.');

  if (!browserClient) {
    const storage = typeof window !== 'undefined' ? window.sessionStorage : undefined;
    browserClient = createClient(url, anon, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: false,
        persistSession: Boolean(storage),
        storage
      }
    });
  }
  return browserClient;
}
