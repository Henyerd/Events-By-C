import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/contact-form";
import { submitIntake } from "./actions";

// How long Vercel lets this page's Server Action run, including the agent
// workflow that runs inside after(). A normal run takes 25-50 seconds; 120
// leaves 2-3x headroom and fits every plan (Hobby caps at 300s, Pro at 800s,
// with Fluid Compute, per Vercel's docs). Must be a literal number here.
// If you change it, change WORKFLOW_DEADLINE_MS in ./actions.ts to match.
export const maxDuration = 120;

export const metadata: Metadata = {
  title: "Book a Consultation | Events by C",
  description:
    "Tell us about your event and we'll be in touch within one business day.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-20 lg:py-28">
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-accent">
        Contact
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">
        Let&apos;s plan something{" "}
        <em className="font-normal italic">wonderful</em>
      </h1>
      <p className="mt-6 max-w-xl leading-relaxed text-muted">
        Share a few details about your event and we&apos;ll be in touch within
        one business day to arrange a consultation.
      </p>
      <div className="mt-12">
        <ContactForm action={submitIntake} />
      </div>
    </main>
  );
}
