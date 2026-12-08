import type { VendorInquiry } from "@/lib/vendor-inquiries";
import { vendorCategoryLabel } from "@/lib/vendor-categories";
import { Pill, formatDate, safeUrl } from "./report-bits";

// The list of vendor enquiries, newest first (the caller sorts). Plain markup
// with no data fetching, so it can be previewed with sample data.
export function VendorInquiryList({ inquiries }: { inquiries: VendorInquiry[] }) {
  return (
    <>
      <p className="type-small mt-10 text-muted">
        {inquiries.length} {inquiries.length === 1 ? "enquiry" : "enquiries"}, newest first
      </p>
      <ul className="mt-3 border-t border-stone">
        {inquiries.map((q) => {
          const site = safeUrl(q.website);
          return (
            <li key={q.id} className="border-b border-stone/70 py-8">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <h2 className="type-h3">{q.business_name}</h2>
                <Pill tone="info">{vendorCategoryLabel(q.category)}</Pill>
              </div>
              <p className="type-small mt-2 text-muted">
                Received {formatDate(q.created_at)} · serves {q.service_area}
              </p>

              <p className="type-body mt-5 max-w-2xl whitespace-pre-line">{q.message}</p>

              <dl className="type-small mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="type-label text-[0.68rem] text-muted">Contact</dt>
                  <dd className="mt-1">{q.contact_name}</dd>
                </div>
                <div>
                  <dt className="type-label text-[0.68rem] text-muted">Email</dt>
                  <dd className="mt-1 break-words">
                    <a href={`mailto:${q.email}`} className="underline underline-offset-4 hover:text-accent">
                      {q.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="type-label text-[0.68rem] text-muted">Phone</dt>
                  <dd className="mt-1">
                    <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4 hover:text-accent">
                      {q.phone}
                    </a>
                  </dd>
                </div>
                {site && (
                  <div>
                    <dt className="type-label text-[0.68rem] text-muted">Website</dt>
                    <dd className="mt-1 break-words">
                      <a
                        href={site}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-accent"
                      >
                        {site.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </li>
          );
        })}
      </ul>
    </>
  );
}
