import type { Metadata } from "next";
import { ButtonLink } from "@/components/marketing/button-link";
import { Logo } from "@/components/marketing/logo";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col bg-paper font-sans text-ink">
      <header className="border-b border-stone/60">
        <div className="mx-auto flex h-20 max-w-7xl items-center px-6 lg:px-10">
          <Logo />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-24">
        <p className="type-eyebrow text-accent">404</p>
        <h1 className="type-h1 mt-4">We couldn&rsquo;t find that page</h1>
        <p className="type-lead mt-6 max-w-xl text-muted">
          The page may have moved, or the link may be mistyped.
        </p>
        <div className="mt-10">
          <ButtonLink href="/">Back to home</ButtonLink>
        </div>
      </main>
    </div>
  );
}
