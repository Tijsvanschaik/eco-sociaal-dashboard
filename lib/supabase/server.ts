import "server-only";

import { getPublicSupabaseEnv, getServerEnv } from "@/lib/env";
import { assertSupabaseJwtRole } from "@/lib/supabase/jwt-role";
import type { Database } from "@/supabase/types/supabase";
import { type CookieOptions, createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";

type CookieToSet = { name: string; value: string; options: CookieOptions };

// Use inside Server Components, Server Actions and Route Handlers.
// Honors the user's session via cookies and therefore respects RLS.
// `cache()` dedupes the cookie-bound client within a single RSC request.
export const createClient = cache(async function createClient() {
  const cookieStore = await cookies();
  const publicEnv = getPublicSupabaseEnv();

  return createServerClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // `set` throws when called from a Server Component; the middleware
            // will refresh the session instead. Safe to ignore here.
          }
        },
      },
    },
  );
});

/**
 * Cookie-free anon client for public surfaces (`/p`, `/tv`, `/embed`).
 * Does not call `cookies()`, so those routes can use `revalidate` / ISR.
 */
export function createAnonClient() {
  const publicEnv = getPublicSupabaseEnv();
  return createSupabaseClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}

/** Request-scoped auth user; avoids duplicate `getUser` across layouts/loaders. */
export const getAuthUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

// Service-role client. NEVER import this from a Client Component.
// Only use when bypassing RLS is unavoidable (e.g. admin operations, webhooks).
export function createServiceRoleClient() {
  const env = getServerEnv();
  assertSupabaseJwtRole(env.SUPABASE_SERVICE_ROLE_KEY, "service_role", "SUPABASE_SERVICE_ROLE_KEY");
  return createSupabaseClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
