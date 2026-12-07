import type { ReportDetail } from "@/lib/reports";
import {
  RESEARCH_CATEGORIES,
  type ResearchCategory,
  type ShortlistItem,
  type WorkflowLogEntry,
  type WorkflowResult,
} from "@/lib/agents/types";
import { PathBadge, Pill, formatCad, formatDate, safeUrl } from "./report-bits";

// Renders one stored report as a document: a single reading column, serif
// section titles, and plain lists and tables. Everything shown comes from the
// saved JSON, so a report looks the same whenever it is opened.

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-14 border-t border-stone pt-8">
      <h2 className="type-h3">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function BulletList({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return <p className="type-body text-muted">{empty}</p>;
  return (
    <ul className="type-body space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="type-body space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-4">
          <span className="type-numeral w-6 shrink-0 text-accent">{i + 1}.</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="type-label text-[0.68rem] text-muted">{label}</dt>
      <dd className="type-body mt-1">{children}</dd>
    </div>
  );
}

const CATEGORY_LABEL: Record<ResearchCategory, string> = {
  venue: "Venues",
  catering: "Catering",
  decor: "Decor",
  photography: "Photography",
};

const ALLOCATION_ORDER = [
  "venue",
  "catering",
  "decor",
  "photography",
  "coordination",
] as const;

const ASSESSMENT_TONE = {
  comfortable: "good",
  tight: "warn",
  insufficient: "bad",
} as const;

function VendorItem({ v }: { v: ShortlistItem }) {
  const site = safeUrl(v.website);
  const price =
    v.price_from != null && v.price_to != null
      ? `${formatCad(v.price_from)} to ${formatCad(v.price_to)}${v.price_unit === "per_guest" ? " per guest" : ""}`
      : null;
  const facts = [
    price,
    v.capacity != null ? `up to ${v.capacity} guests` : null,
    v.rating != null
      ? `${v.rating} stars${v.rating_count != null ? ` (${v.rating_count} reviews)` : ""}`
      : null,
    v.address,
  ].filter(Boolean);

  return (
    <li className="border-b border-stone/70 py-5 first:pt-0 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h4 className="type-h4">{v.name}</h4>
        <Pill tone={v.source === "partner" ? "good" : "neutral"}>
          {v.source === "partner" ? "Partner" : "Google Places"}
        </Pill>
      </div>
      {facts.length > 0 && (
        <p className="type-small mt-1 text-muted">{facts.join("  ·  ")}</p>
      )}
      <p className="type-body mt-2">{v.why_it_fits}</p>
      {v.watch_outs && (
        <p className="type-small mt-2 text-ochre">
          <span className="font-semibold">To verify: </span>
          {v.watch_outs}
        </p>
      )}
      {site && (
        <a
          href={site}
          target="_blank"
          rel="noopener noreferrer"
          className="type-small mt-2 inline-block text-accent underline underline-offset-4 hover:text-accent-dark"
        >
          Visit website
        </a>
      )}
    </li>
  );
}

const LOG_TONE: Record<WorkflowLogEntry["status"], string> = {
  started: "text-muted",
  ok: "",
  error: "text-brick",
  fired: "font-semibold text-ochre",
  not_fired: "text-muted",
  skipped: "text-muted",
};

function WorkflowLog({ log }: { log: WorkflowLogEntry[] }) {
  return (
    <details className="mt-14 border-t border-stone pt-8">
      <summary className="type-h3 cursor-pointer select-none marker:text-accent">
        Workflow log
        <span className="type-small ml-3 font-sans text-muted">
          {log.length} steps
        </span>
      </summary>
      <p className="type-small mt-4 max-w-xl text-muted">
        The order the agents ran in, and which branches fired.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left font-mono text-[0.75rem] leading-relaxed">
          <tbody>
            {log.map((e, i) => (
              <tr key={i} className={`border-b border-stone/60 align-top ${LOG_TONE[e.status]}`}>
                <td className="py-2 pr-4 whitespace-nowrap tabular-nums">
                  +{(e.elapsed_ms / 1000).toFixed(1)}s
                </td>
                <td className="py-2 pr-4 whitespace-nowrap uppercase">{e.kind}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{e.name}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{e.status}</td>
                <td className="py-2">{e.message}</td>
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

  const lines = ALLOCATION_ORDER.flatMap((key) =>
    budget.allocation[key] ? [{ key, ...budget.allocation[key] }] : [],
  );
  const total = lines.reduce((sum, l) => sum + l.amount, 0);

  const grouped = RESEARCH_CATEGORIES.map((category) => ({
    category,
    items: (research?.shortlist ?? []).filter((v) => v.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <Section title="Summary">
        <p className="type-lead">{report.summary}</p>
      </Section>

      <Section title="Client snapshot">
        <p className="type-body">{report.client_snapshot}</p>
        {intake.style_notes.length > 0 && (
          <p className="type-small mt-3 text-muted">
            Style: {intake.style_notes.join(", ")}
          </p>
        )}
      </Section>

      <Section title="Risks and flags">
        <BulletList items={report.risks_and_flags} empty="Nothing flagged." />
      </Section>

      <Section title="Budget">
        <dl className="grid gap-6 border-y border-stone/70 py-5 sm:grid-cols-3">
          <Fact label="Assessment">
            <Pill tone={ASSESSMENT_TONE[budget.assessment]}>{budget.assessment}</Pill>
          </Fact>
          <Fact label="Per guest">
            <span className="type-figure">{formatCad(budget.cost_per_guest)}</span>
          </Fact>
          <Fact label="Realistic range">
            <span className="type-figure">
              {formatCad(benchmarks.floor_total_cad)} to{" "}
              {formatCad(benchmarks.comfortable_total_cad)}
            </span>
          </Fact>
        </dl>

        <table className="type-body mt-6 w-full">
          <thead>
            <tr className="border-b border-stone">
              <th className="type-label py-2 text-left font-medium text-muted">Line</th>
              <th className="type-label py-2 text-right font-medium text-muted">Amount</th>
              <th className="type-label hidden py-2 pl-6 text-left font-medium text-muted sm:table-cell">
                Share
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.key} className="border-b border-stone/60">
                <td className="py-3 capitalize">{line.key}</td>
                <td className="py-3 text-right tabular-nums">{formatCad(line.amount)}</td>
                <td className="hidden py-3 pl-6 sm:table-cell">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-full max-w-40 bg-sand">
                      <div
                        className="h-full bg-accent"
                        style={{ width: `${Math.min(100, Math.max(0, line.percent))}%` }}
                      />
                    </div>
                    <span className="type-small w-12 whitespace-nowrap tabular-nums text-muted">
                      {Math.round(line.percent * 10) / 10}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            <tr>
              <td className="type-label pt-3 text-muted">Total</td>
              <td className="pt-3 text-right font-semibold tabular-nums">{formatCad(total)}</td>
              <td className="hidden sm:table-cell" />
            </tr>
          </tbody>
        </table>

        <p className="type-body mt-6">{report.budget_commentary}</p>
        <p className="type-small mt-4 text-muted">
          Venue and catering figures come from the partner packages in the
          vendors table. Decor, photography and coordination benchmarks are
          still placeholders.
        </p>
      </Section>

      {budget.alternatives.length > 0 && (
        <Section title={branches.budget_gap ? "Realistic alternatives" : "Ways to adjust"}>
          <ol className="space-y-6">
            {budget.alternatives.map((alt, i) => (
              <li key={i} className="flex gap-4">
                <span className="type-numeral w-6 shrink-0 text-accent">{i + 1}.</span>
                <div>
                  <p className="type-body font-medium">{alt.option}</p>
                  <p className="type-small mt-1.5 text-muted">
                    <span className="font-semibold text-ink">Trade-off: </span>
                    {alt.tradeoff}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section title="Vendor shortlist">
        {research === null ? (
          <p className="type-body text-muted">
            Skipped. The budget does not fit the guest count, so the workflow
            returned the alternatives above instead of a shortlist.
          </p>
        ) : (
          <>
            {branches.venue_booked && (
              <p className="type-small mb-5 text-muted">
                Venue search skipped: the client already has a venue
                {intake.venue_name ? ` (${intake.venue_name})` : ""}.
              </p>
            )}
            {research.warnings.length > 0 && (
              <p className="type-small mb-5 text-ochre">{research.warnings.join(" ")}</p>
            )}
            {research.shortlist.some((v) => v.source === "partner") && (
              <p className="type-small mb-6 border-l-2 border-ochre bg-ochre-soft/50 px-4 py-3">
                <span className="font-semibold">Disclose to the client: </span>
                options marked Partner pay Events by C a referral fee only if
                the client books with them. Tell the client which options are
                partners when you present this shortlist, so they can weigh it
                themselves.
              </p>
            )}
            {research.shortlist.length === 0 && (
              <p className="type-body text-muted">{research.notes}</p>
            )}
            <div className="space-y-10">
              {grouped.map(({ category, items }) => (
                <div key={category}>
                  <h3 className="type-label mb-4 text-accent">{CATEGORY_LABEL[category]}</h3>
                  <ul>
                    {items.map((v) => (
                      <VendorItem key={v.id} v={v} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="type-body mt-8">{report.vendor_commentary}</p>
          </>
        )}
      </Section>

      <Section title="Next steps">
        <NumberedList items={report.next_steps} />
      </Section>

      <Section title="Questions for the client">
        <BulletList items={report.follow_up_questions} empty="None." />
      </Section>

      <WorkflowLog log={result.log} />
    </>
  );
}

export function ReportView({ report }: { report: ReportDetail }) {
  const { stored, intake } = report;
  const complete = stored.status === "complete" ? stored.result : null;

  return (
    <article className="mt-8">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <p className="type-eyebrow text-accent">Client report</p>
          <PathBadge status={stored.status} path={complete?.path ?? null} />
        </div>
        <h1 className="type-h2 mt-4">{intake?.client_name ?? "Client"}</h1>
        <p className="type-lead mt-3 text-muted">
          {complete?.report.headline ?? "The workflow could not finish this report."}
        </p>
        <p className="type-small mt-4 text-muted">
          Received {formatDate(report.created_at)}
          {complete && ` · analysed in ${(complete.totals.duration_ms / 1000).toFixed(0)} seconds`}
        </p>
      </header>

      {intake && (
        <dl className="mt-8 grid gap-x-8 gap-y-5 border border-stone bg-white p-6 sm:grid-cols-2">
          <Fact label="Client">{intake.client_name}</Fact>
          <Fact label="Contact">
            <a href={`mailto:${intake.email}`} className="underline underline-offset-4 hover:text-accent">
              {intake.email}
            </a>
            {intake.phone && <span className="block text-muted">{intake.phone}</span>}
          </Fact>
          <Fact label="Event">
            <span className="capitalize">{intake.event_type}</span>
            {intake.event_date && <span className="text-muted"> · {intake.event_date}</span>}
          </Fact>
          <Fact label="Guests and budget">
            {intake.guest_count} guests · {formatCad(intake.budget)}
          </Fact>
          <Fact label="Venue">
            {intake.has_venue ? (intake.venue_name ?? "Booked") : "Not booked yet"}
          </Fact>
          {intake.notes && (
            <div className="sm:col-span-2">
              <dt className="type-label text-[0.68rem] text-muted">In their words</dt>
              <dd className="type-body mt-1 font-serif text-lg italic">
                &ldquo;{intake.notes}&rdquo;
              </dd>
            </div>
          )}
        </dl>
      )}

      {complete ? (
        <Complete result={complete} />
      ) : (
        stored.status === "failed" && (
          <>
            <Section title="What went wrong">
              <p className="type-body text-brick">{stored.error}</p>
              <p className="type-small mt-3 text-muted">
                The client&apos;s details above were saved. You can follow up with them directly.
              </p>
            </Section>
            <WorkflowLog log={stored.log} />
          </>
        )
      )}
    </article>
  );
}
