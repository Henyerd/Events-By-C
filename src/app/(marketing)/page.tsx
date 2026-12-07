import Link from "next/link";
import { ButtonLink } from "@/components/marketing/button-link";
import { CtaBand } from "@/components/marketing/cta-band";
import { Eyebrow } from "@/components/marketing/eyebrow";
import { Transparency } from "@/components/marketing/transparency";
import { ImagePlaceholder } from "@/components/marketing/image-placeholder";
import { services } from "@/lib/site";

// Rotating neutral tones for the service photo placeholders.
const cardTones = ["bg-stone", "bg-sand", "bg-[#c9bba9]"];

export default function HomePage() {
  return (
    <>
      {/* Hero: full-width photo placeholder with the headline over it */}
      <section className="relative flex min-h-[78svh] items-end bg-umber text-paper">
        <ImagePlaceholder
          label="Full-width hero image"
          className="absolute inset-0 items-start justify-end"
        />
        <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 pt-32 lg:px-10 lg:pb-24">
          <p className="type-eyebrow mb-6 text-paper/70">
            Calgary, Alberta
          </p>
          <h1 className="type-display max-w-4xl">
            Celebrations, <em className="font-normal italic">thoughtfully</em>{" "}
            composed.
          </h1>
          <p className="type-lead mt-8 max-w-xl text-paper/80">
            Event coordination in Calgary. We find the right venues
            and suppliers for you, manage them on your behalf, and make sure
            what was promised actually shows up.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <ButtonLink href="/contact">Book a Consultation</ButtonLink>
            <ButtonLink href="/services" variant="outline">
              Explore Services
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="max-w-2xl">
          <Eyebrow>What we do</Eyebrow>
          <h2 className="type-h2 mt-4">
            Three kinds of event we take care of
          </h2>
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {services.map((service, i) => (
            <Link
              key={service.slug}
              href={`/services#${service.slug}`}
              className="group block"
            >
              <ImagePlaceholder
                label={service.title}
                className={`aspect-[4/5] text-ink ${cardTones[i]} transition-opacity group-hover:opacity-90`}
              />
              <p className="type-numeral mt-6 text-muted">
                {service.number}
              </p>
              <h3 className="type-h3 mt-1">{service.title}</h3>
              <p className="type-body mt-3 text-muted">
                {service.summary}
              </p>
              <span className="type-label mt-5 inline-block border-b border-accent pb-1 text-accent">
                Learn more
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="bg-sand">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:gap-20 lg:px-10 lg:py-32">
          <ImagePlaceholder
            label="Founder portrait"
            className="aspect-[4/5] bg-stone text-ink"
          />
          <div>
            <Eyebrow>About</Eyebrow>
            <h2 className="type-h2 mt-4">I got into this from the other side of the bar</h2>
            <p className="type-body mt-6 text-muted">
              I started out serving and bartending weddings and corporate
              events, and I spent a lot of nights watching other people&rsquo;s
              big days from behind a service station. I saw how often the
              stress was avoidable.
            </p>
            <p className="type-body mt-4 text-muted">
              Events by C is built on that. I don&rsquo;t own a venue and I
              don&rsquo;t sell you food. I find the right people for your
              event, and I make sure they deliver what they said they would.
            </p>
            <Link
              href="/about"
              className="type-label mt-8 inline-block border-b border-accent pb-1 text-accent"
            >
              Our story
            </Link>
          </div>
        </div>
      </section>

      {/* How we are paid */}
      <Transparency />

      {/* Consultation CTA band */}
      <CtaBand
        title="Let&rsquo;s plan something worth remembering"
        body="Tell us about your event and we&rsquo;ll reply within one business day to set up a consultation."
      />
    </>
  );
}
