import type { ReportDetail } from "@/lib/reports";
import type {
  ResearchCategory,
  ShortlistItem,
  WorkflowLogEntry,
  WorkflowResult,
} from "@/lib/agents/types";
import { PathBadge, formatCad, formatDate, safeUrl } from "./report-bits";

// Renders one stored report. Everything shown comes from the saved JSON, so a
// report looks the same whenever it is opened.

const sectionTitle = "mt-10 text-lg font-semibold";
const card = "rounded-lg border border-foreground/15 p-4";

function List({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="mt-2 opacity-60">None.</p>;
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

const CATEGORY_LABEL: Record<ResearchCategory, string> = {
  venue: "Venues",
  catering: "Catering",
  decor: "Decor",
  photography: "Photography",
};

function VendorCard({ v }: { v: ShortlistItem }) {
  const site = safeUrl(v.website);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="font-semibold">{v.name}</h4>
        <span
          className={`rounded-full px-2 py-0.5 text-xs ${
            v.source === "partner"
              ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
              : "bg-foreground/10"
          }`}
        >
          {v.source === "partner" ? "Partner" : "Google Places"}
        </span>
        {v.rating != null && (
          <span className="text-sm opacity-70">
            ★ {v.rating}
            {v.rating_count != null ? ` (${v.rating_count})` : ""}
          </span>
        )}
      </div>
      {(v.price_from != null || v.capacity != null) && (
        <p className="mt-1 text-sm opacity-80">
          {v.price_from != null && v.price_to != null &&
            `${formatCad(v.price_from)} to ${formatCad(v.price_to)}${v.price_unit === "per_guest" ? " per guest" : ""}`}
          {v.capacity != null && ` · up to ${v.capacity} guests`}
        </p>
      )}
      {v.address && <p className="mt-1 text-sm opacity-70">{v.address}</p>}
      <p className="mt-2 text-sm">{v.why_it_fits}</p>
      {v.watch_outs && (
        <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
          Check: {v.watch_outs}
        </p>
      )}
      {site && (
        <a href={site} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm underline">
          Website
        </a>
      )}
    </div>
  );
}

const LOG_TONE: Record<WorkflowLogEntry["status"], string> = {
  started: "opacity-60",
  ok: "",
  error: "text-red-700 dark:text-red-300",
  fired: "font-semibold text-amber-800 dark:text-amber-300",
  not_fired: "opacity-70",
  skipped: "opacity-70",
};

function WorkflowLog({ log }: { log: WorkflowLogEntry[] }) {
  return (
    <details className="mt-10">
      <summary className="cursor-pointer text-lg font-semibold">
        Workflow log ({log.length} steps)
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left font-mono text-xs">
          <tbody>
            {log.map((e, i) => (
              <tr key={i} className={`border-b border-foreground/10 align-top ${LOG_TONE[e.status]}`}>
                <td className="py-1.5 pr-3 whitespace-nowrap">+{(e.elapsed_ms / 1000).toFixed(1)}s</td>
                <td className="py-1.5 pr-3 whitespace-nowrap uppercase">{e.kind}</td>
                <td className="py-1.5 pr-3 whitespace-nowrap">{e.name}</td>
                <td className="py-1.5 pr-3 whitespace-nowrap">{e.status}</td>
                <td className="py-1.5">{e.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Complete({ result }: { result: WorkflowResult }) {
  const { report, budget, benchmarks, research, branches, intake } = result;
  const lines = Object.entries(budget.allocation) as [string, { amount: number; percent: number }][];
  const grouped = new Map<ResearchCategory, ShortlistItem[]>();
  for (const item of research?.shortlist ?? []) {
    grouped.set(item.category, [...(grouped.get(item.category) ?? []), item]);
  }

  return (
    <>
      <p className="mt-4 text-lg">{report.summary}</p>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span className={`${card} py-2`}>
          Venue booked branch: <strong>{branches.venue_booked ? "fired" : "no"}</strong>
        </span>
        <span className={`${card} py-2`}>
          Budget gap branch: <strong>{branches.budget_gap ? "fired" : "no"}</strong>
        </span>
        <span className={`${card} py-2`}>
          Ran in {(result.totals.duration_ms / 1000).toFixed(0)}s
        </span>
      </div>

      <h2 className={sectionTitle}>Client snapshot</h2>
      <p className="mt-2">{report.client_snapshot}</p>
      {intake.style_notes.length > 0 && (
        <p className="mt-2 text-sm opacity-70">Style: {intake.style_notes.join(", ")}</p>
      )}

      <h2 className={sectionTitle}>Risks and flags</h2>
      <List items={report.risks_and_flags} />

      <h2 className={sectionTitle}>Budget</h2>
      <p className="mt-2 text-sm opacity-80">
        Assessment: <strong className="capitalize">{budget.assessment}</strong>
        {budget.cost_per_guest != null && ` · ${formatCad(budget.cost_per_guest)} per guest`}
        {" · "}realistic floor {formatCad(benchmarks.floor_total_cad)}, comfortable {formatCad(benchmarks.comfortable_total_cad)}
      </p>
      <table className="mt-3 w-full max-w-md text-left text-sm">
        <tbody>
          {lines.map(([name, line]) => (
            <tr key={name} className="border-b border-foreground/10">
              <td className="py-1.5 capitalize">{name}</td>
              <td className="py-1.5 text-right">{formatCad(line.amount)}</td>
              <td className="py-1.5 text-right opacity-70">{line.percent}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3">{report.budget_commentary}</p>
      <p className="mt-2 text-xs opacity-60">
        Venue and catering benchmarks come from the partner packages in the vendors table.
        Decor, photography and coordination benchmarks are still placeholders.
      </p>

      {budget.alternatives.length > 0 && (
        <>
          <h2 className={sectionTitle}>
            {branches.budget_gap ? "Realistic alternatives" : "Ways to adjust"}
          </h2>
          <div className="mt-2 space-y-3">
            {budget.alternatives.map((alt, i) => (
              <div key={i} className={card}>
                <p className="font-medium">{alt.option}</p>
                <p className="mt-1 text-sm opacity-80">Trade-off: {alt.tradeoff}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className={sectionTitle}>Vendor shortlist</h2>
      {research === null ? (
        <p className="mt-2 opacity-70">
          Skipped: the budget does not fit the guest count, so the workflow returned the
          alternatives above instead of a shortlist.
        </p>
      ) : (
        <>
          {branches.venue_booked && (
            <p className="mt-2 text-sm opacity-70">
              Venue search skipped: the client already has a venue
              {intake.venue_name ? ` (${intake.venue_name})` : ""}.
            </p>
          )}
          {research.warnings.length > 0 && (
            <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
              {research.warnings.join(" ")}
            </p>
          )}
          {research.shortlist.length === 0 && <p className="mt-2 opacity-70">{research.notes}</p>}
          {[...grouped.entries()].map(([category, items]) => (
            <div key={category}>
              <h3 className="mt-5 font-medium">{CATEGORY_LABEL[category]}</h3>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {items.map((v) => (
                  <VendorCard key={v.id} v={v} />
                ))}
              </div>
            </div>
          ))}
          <p className="mt-4">{report.vendor_commentary}</p>
        </>
      )}

      <h2 className={sectionTitle}>Next steps</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        {report.next_steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>

      <h2 className={sectionTitle}>Questions for the client</h2>
      <List items={report.follow_up_questions} />

      <WorkflowLog log={result.log} />
    </>
  );
}

export function ReportView({ report }: { report: ReportDetail }) {
  const { stored, intake } = report;
  const complete = stored.status === "complete" ? stored.result : null;

  return (
    <article className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">
          {complete?.report.headline ?? `${intake?.client_name ?? "Client"}: report failed`}
        </h1>
        <PathBadge status={stored.status} path={complete?.path ?? null} />
      </div>
      <p className="mt-1 text-sm opacity-70">Received {formatDate(report.created_at)}</p>

      {intake && (
        <div className={`${card} mt-4 text-sm`}>
          <p>
            <strong>{intake.client_name}</strong> · {intake.email}
            {intake.phone ? ` · ${intake.phone}` : ""}
          </p>
          <p className="mt-1 capitalize opacity-80">
            {intake.event_type}
            {intake.event_date ? ` · ${intake.event_date}` : ""} · {intake.guest_count} guests ·{" "}
            {formatCad(intake.budget)}
            {intake.has_venue ? ` · venue: ${intake.venue_name ?? "booked"}` : ""}
          </p>
          {intake.notes && <p className="mt-2 normal-case">&ldquo;{intake.notes}&rdquo;</p>}
        </div>
      )}

      {complete ? (
        <Complete result={complete} />
      ) : (
        stored.status === "failed" && (
          <>
            <p className="mt-6 text-red-700 dark:text-red-300">
              The workflow failed: {stored.error}
            </p>
            <WorkflowLog log={stored.log} />
          </>
        )
      )}
    </article>
  );
}
