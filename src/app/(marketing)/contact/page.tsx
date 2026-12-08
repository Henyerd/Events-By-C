import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/contact-form";
import { Eyebrow } from "@/components/marketing/eyebrow";
import { VendorForm } from "@/components/marketing/vendor-form";
import { siteConfig } from "@/lib/site";
import { submitIntake, submitVendorInquiry } from "./actions";

// How long Vercel lets this page's Server Action run, including the agent
// workflow that runs inside after(). A normal run takes 25-50 seconds; 120
// leaves 2-3x headroom and fits every plan (Hobby caps at 300s, Pro at 800s,
// with Fluid Compute, per Vercel's docs). Must be a literal number here.
// If you change it, change WORKFLOW_DEADLINE_MS in ./actions.ts to match.
export const maxDuration = 120;

export const metadata: Metadata = {
  title: "Book a Consultation",
  description:
    "Tell us about your event and we'll be in touch within one business day.",
};

export default function ContactPage() {
  return (
    <main>
      {/* 1. Clients planning an event */}
      <section className="mx-auto w-full max-w-3xl px-6 pb-20 pt-20 lg:pb-28 lg:pt-28">
        <p className="type-eyebrow text-accent">Contact</p>
        <h1 className="type-h1 mt-4">
          Let&apos;s plan something{" "}
          <em className="font-normal italic">wonderful</em>
        </h1>
        <p className="type-lead mt-6 max-w-xl text-muted">
          Share a few details about your event and we&apos;ll be in touch within
          one business day to arrange a consultation.
        </p>
        <div className="mt-12">
          <ContactForm action={submitIntake} />
        </div>
      </section>

      {/* 2. Vendors who want to partner with us. A full-width band, so the two
          forms can't be mistaken for one. */}
      <section id="vendors" className="border-y border-stone bg-sand">
        <div className="mx-auto w-full max-w-3xl px-6 py-20 lg:py-28">
          <Eyebrow>For vendors</Eyebrow>
          <h2 className="type-h2 mt-4">Are you a vendor?</h2>
          <p className="type-lead mt-6 max-w-xl text-muted">
            We&apos;re always adding partner venues, caterers, decorators and
            photographers. Partners pay nothing until a booking completes.
          </p>
          <div className="mt-12">
            <VendorForm action={submitVendorInquiry} />
          </div>
        </div>
      </section>

      {/* 3. How to reach us directly */}
      <section className="mx-auto w-full max-w-3xl px-6 py-16 lg:py-20">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="type-label text-muted">Email</p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="type-body mt-2 block break-words hover:text-accent"
            >
              {siteConfig.email}
            </a>
          </div>
          <div>
            <p className="type-label text-muted">Phone</p>
            <a
              href={`tel:${siteConfig.phoneTel}`}
              className="type-body mt-2 block hover:text-accent"
            >
              {siteConfig.phone}
            </a>
          </div>
          <div>
            <p className="type-label text-muted">Based in</p>
            <p className="type-body mt-2">{siteConfig.location}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
