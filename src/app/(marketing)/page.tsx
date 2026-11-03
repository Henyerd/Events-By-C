import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Events by C</h1>
      <p className="text-lg opacity-70">Landing page placeholder.</p>
      <Link
        href="/dashboard"
        className="rounded-md bg-foreground px-4 py-2 text-background"
      >
        Go to dashboard
      </Link>
    </main>
  );
}
