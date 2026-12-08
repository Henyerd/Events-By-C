import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { logout } from "@/app/(auth)/actions";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/site";

// Reads the login cookie, so it must render inside <Suspense>.
async function UserMenu() {
  // getClaims() checks token expiry with Date.now(), which can't be prerendered.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email;

  return (
    <div className="flex items-center gap-4">
      {typeof email === "string" && (
        <span className="type-small hidden text-muted lg:inline">{email}</span>
      )}
      <form action={logout}>
        <button
          type="submit"
          className="type-label whitespace-nowrap border border-stone px-4 py-2.5 text-ink transition-colors hover:border-accent hover:text-accent"
        >
          Log out
        </button>
      </form>
    </div>
  );
}

const navClass =
  "type-label whitespace-nowrap text-ink/80 transition-colors hover:text-accent";

export function DashboardHeader() {
  return (
    <header className="border-b border-stone/60 bg-paper">
      <div className="mx-auto flex h-20 max-w-5xl items-center justify-between gap-6 px-6">
        <div className="flex items-center gap-6 sm:gap-10">
          <Link href="/dashboard" className="flex items-center gap-3 text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current font-serif text-xl leading-none">
              C
            </span>
            <span className="hidden flex-col sm:flex">
              <span className="type-h4 leading-none">{siteConfig.name}</span>
              <span className="type-label mt-1 text-[0.65rem] text-muted">
                Admin
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-5 sm:gap-8">
            <Link href="/dashboard/reports" className={navClass}>
              Reports
            </Link>
            <Link href="/dashboard/vendors" className={navClass}>
              Vendors
            </Link>
            <Link href="/" className={`${navClass} hidden sm:inline`}>
              View site
            </Link>
          </nav>
        </div>
        <Suspense fallback={<div className="h-10 w-24" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
