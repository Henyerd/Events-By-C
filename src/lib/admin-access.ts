import "server-only";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// The one place that decides who is an admin. Every admin-only page reads its
// data through adminClient(), so the rule can't differ between pages.
//
// Access is enforced in two layers:
//  1. The database (row-level security): the admin-only tables can only be read
//     by users who have a row in public.admins. This is the real lock.
//  2. This file: it looks up the user's admins row first, so a non-admin gets
//     a clear "no access" answer instead of an empty table (which is what the
//     database alone would return, and which looks like "nothing here yet").

// Either the data, or a signal that the user isn't an admin.
export type Access<T> = { access: "granted"; data: T } | { access: "denied" };

// Returns a Supabase client running as the logged-in admin, or null if the
// logged-in user isn't an admin. Sends logged-out visitors to /login.
export async function adminClient() {
  // Login checks compare token expiry with the current time, which can't be
  // prerendered, so this must run at request time.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  // RLS on public.admins only lets a user see their own row, so this finds a
  // row only if the logged-in user is an admin.
  const { data: row, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Could not check admin access: ${error.message}`);
  return row ? supabase : null;
}
