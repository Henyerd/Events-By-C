// Small shared display helpers for the dashboard report pages.

const cad = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0,
});

export function formatCad(value: number | null | undefined) {
  return value == null ? "-" : cad.format(Number(value));
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Edmonton",
  });
}

const BADGES = {
  failed: ["Failed", "bg-red-500/15 text-red-700 dark:text-red-300"],
  budget_gap: ["Budget gap", "bg-amber-500/20 text-amber-800 dark:text-amber-300"],
  venue_booked: ["Venue booked", "bg-sky-500/15 text-sky-800 dark:text-sky-300"],
  full: ["Full workflow", "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"],
} as const;

export function PathBadge({
  status,
  path,
}: {
  status: "complete" | "failed" | null;
  path: "full" | "venue_booked" | "budget_gap" | null;
}) {
  const key = status === "failed" ? "failed" : path;
  if (!key) return <span className="opacity-50">-</span>;
  const [label, tone] = BADGES[key];
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>
      {label}
    </span>
  );
}

// Only http(s) links are rendered as links (the URLs come from Google).
export function safeUrl(url: string | null | undefined) {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
