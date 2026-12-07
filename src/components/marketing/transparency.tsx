import { transparencyPoints } from "@/lib/site";

// Dark band explaining, plainly, what we do and don't own and how we're paid.
// The three points live in src/lib/site.ts so the wording is identical on every
// page that shows them.
export function Transparency() {
  return (
    <section className="bg-umber text-paper">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="max-w-3xl">
          <p className="type-eyebrow text-paper/60">Transparent by design</p>
          <h2 className="type-h2 mt-4">
            We don&rsquo;t own the venue.{" "}
            <em className="font-normal italic">
              We&rsquo;re upfront about how we&rsquo;re paid.
            </em>
          </h2>
        </div>
        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {transparencyPoints.map((point, i) => (
            <div key={point.title} className="border-t border-paper/20 pt-6">
              <p className="type-numeral text-paper/60">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="type-h3 mt-2">{point.title}</h3>
              <p className="type-body mt-3 text-paper/75">{point.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
