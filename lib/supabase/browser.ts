'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseEnv } from './env';

let cachedBrowserClient: SupabaseClient | undefined;

/**
 * Create or reuse a cookie-backed Supabase browser client for Client Components.
 */
export function createSupabaseBrowserClient(): SupabaseClient {
  if (cachedBrowserClient) {
    return cachedBrowserClient;
  }

  const { url, publishableKey } = getSupabaseEnv();
  cachedBrowserClient = createBrowserClient(url, publishableKey);
  return cachedBrowserClient;
}
