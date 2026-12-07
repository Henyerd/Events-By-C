import type { Metadata } from "next";
import { CtaBand } from "@/components/marketing/cta-band";
import { Eyebrow } from "@/components/marketing/eyebrow";
import { ImagePlaceholder } from "@/components/marketing/image-placeholder";
import { Transparency } from "@/components/marketing/transparency";

export const metadata: Metadata = {
  title: "About",
  description:
    "I started out serving and bartending weddings. Events by C is a Calgary event coordination company that finds your vendors, manages them for you, and holds them to what they promised.",
};

export default function AboutPage() {
  return (
    <>
      {/* Page header */}
      <section className="mx-auto max-w-7xl px-6 pb-8 pt-20 lg:px-10 lg:pt-28">
        <Eyebrow>About</Eyebrow>
        <h1 className="type-h1 mt-4 max-w-3xl">
          Someone to hold the{" "}
          <em className="font-normal italic">plan</em> together
        </h1>
      </section>

      {/* Founder story */}
      <section className="mx-auto grid max-w-7xl items-start gap-12 px-6 py-16 md:grid-cols-5 md:gap-20 lg:px-10 lg:py-24">
        <div className="md:col-span-2">
          <ImagePlaceholder
            label="Founder portrait"
            className="aspect-[4/5] bg-stone text-ink"
          />
          <p className="type-numeral mt-4 text-muted">Founder, Events by C</p>
        </div>

        <div className="space-y-6 md:col-span-3">
          <p className="type-lead">
            I got into this from the other side of the bar. I started out
            serving and bartending weddings and corporate events, and I spent a
            lot of nights watching other people&rsquo;s big days from behind a
            service station. What stuck with me was never the decor. It was the
            look on a dad&rsquo;s face during a speech, or a couple finally
            sitting down together at the end of the night.
          </p>
          <p className="type-lead text-muted">
            I also saw how often the stress was avoidable. The difference
            between a good event and a hard one is almost never the budget.
            It&rsquo;s whether somebody is holding the plan together so
            everyone else can actually be present for it.
          </p>
          <p className="type-h3 border-l-2 border-accent pl-6">
            Events by C is built on that. I don&rsquo;t own a venue and I
            don&rsquo;t sell you food. I work for you. I find the right people
            for your event, and I make sure they deliver what they said they
            would.
          </p>
        </div>
      </section>

      <Transparency />

      <CtaBand
        title="Let’s talk about your event"
        body="Tell us what you’re planning. We’ll reply within one business day to arrange a consultation."
      />
    </>
  );
}
