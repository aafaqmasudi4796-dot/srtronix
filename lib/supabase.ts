import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Resolve public Supabase credentials from Next.js environment variables (.env.local).
 * Never read or expose secret/service-role keys in shared/client-safe utilities.
 */
function getPublicSupabaseEnv(): { url: string; publishableKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL in environment variables (.env.local).'
    );
  }

  if (!publishableKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in environment variables (.env.local).'
    );
  }

  return { url, publishableKey };
}

/**
 * Create a new Supabase client instance configured from .env.local.
 * Safe for use in Client Components, Server Components, and Route Handlers.
 */
export function createSupabaseClient(): SupabaseClient {
  const { url, publishableKey } = getPublicSupabaseEnv();
  const isBrowser = typeof window !== 'undefined';

  return createClient(url, publishableKey, {
    auth: {
      persistSession: isBrowser,
      autoRefreshToken: isBrowser,
    },
  });
}

let browserClient: SupabaseClient | undefined;

/**
 * Return a memoized Supabase client in the browser, or a fresh client on the server.
 */
export function getSupabaseClient(): SupabaseClient {
  if (typeof window === 'undefined') {
    return createSupabaseClient();
  }

  if (!browserClient) {
    browserClient = createSupabaseClient();
  }

  return browserClient;
}
