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

// Pill used for outcomes, budget assessments and vendor sources.
const TONES = {
  good: "bg-moss-soft text-moss",
  warn: "bg-ochre-soft text-ochre",
  info: "bg-slate-soft text-slate",
  bad: "bg-brick-soft text-brick",
  neutral: "bg-sand text-muted",
} as const;

export function Pill({
  tone,
  children,
}: {
  tone: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`type-label inline-block whitespace-nowrap rounded-full px-3 py-1 text-[0.68rem] ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

const OUTCOMES = {
  failed: ["Failed", "bad"],
  budget_gap: ["Budget gap", "warn"],
  venue_booked: ["Venue booked", "info"],
  full: ["Full workflow", "good"],
} as const;

export function PathBadge({
  status,
  path,
}: {
  status: "complete" | "failed" | null;
  path: "full" | "venue_booked" | "budget_gap" | null;
}) {
  const key = status === "failed" ? "failed" : path;
  if (!key) return <span className="text-muted">-</span>;
  const [label, tone] = OUTCOMES[key];
  return <Pill tone={tone}>{label}</Pill>;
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
