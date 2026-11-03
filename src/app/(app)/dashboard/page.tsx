import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { logout } from "@/app/(auth)/actions";
import { createClient } from "@/lib/supabase/server";

// Reads the login cookie, so it must render inside <Suspense>.
async function UserEmail() {
  // getClaims() checks token expiry with Date.now(), which can't be prerendered.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  // Second line of defense in case the proxy is ever bypassed.
  if (!data?.claims) redirect("/login");

  return <p className="mt-2 opacity-70">Signed in as {data.claims.email}</p>;
}

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<p className="mt-2 opacity-70">Loading...</p>}>
        <UserEmail />
      </Suspense>
      <form action={logout} className="mt-6">
        <button
          type="submit"
          className="rounded-md border border-foreground/30 px-4 py-2"
        >
          Log out
        </button>
      </form>
    </main>
  );
}
