import "server-only";
import { createClient } from "@supabase/supabase-js";

// Supabase client that uses the secret (service-role) key, which bypasses
// Row Level Security. Server-only: the "server-only" import makes the build
// fail if this file is ever pulled into code that runs in the browser, and
// the key has no NEXT_PUBLIC_ prefix so Next.js never ships it to the client.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
