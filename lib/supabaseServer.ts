import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function isSupabaseServerConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabaseServerClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRole) throw new Error('Supabase server environment variables are missing.');

  return createClient(url, serviceRole, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}
