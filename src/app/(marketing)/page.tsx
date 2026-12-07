import Link from "next/link";
import { ButtonLink } from "@/components/marketing/button-link";
import { ImagePlaceholder } from "@/components/marketing/image-placeholder";
import { services } from "@/lib/site";

// Rotating neutral tones for the service photo placeholders.
const cardTones = ["bg-stone", "bg-sand", "bg-[#c9bba9]"];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-medium uppercase tracking-[0.25em] text-accent">
      {children}
    </p>
  );
}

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
          <p className="mb-6 text-xs font-medium uppercase tracking-[0.3em] text-paper/70">
            Calgary, Alberta
          </p>
          <h1 className="max-w-4xl font-serif text-5xl font-medium leading-[1.05] md:text-7xl lg:text-8xl">
            Celebrations, <em className="font-normal italic">thoughtfully</em>{" "}
            composed.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-paper/80">
            Placeholder: a one-sentence promise about wedding, corporate and
            milestone events planned with calm and care.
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
          <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
            Three ways we bring your event to life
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
              <p className="mt-6 font-serif text-lg italic text-muted">
                {service.number}
              </p>
              <h3 className="mt-1 font-serif text-3xl">{service.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">
                {service.summary}
              </p>
              <span className="mt-5 inline-block border-b border-accent pb-1 text-xs font-medium uppercase tracking-[0.18em] text-accent">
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
            <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
              Calm, considered coordination
            </h2>
            <p className="mt-6 leading-relaxed text-muted">
              Placeholder: a short paragraph about who is behind Events by C,
              what you believe about good events, and how you work with clients
              from the first conversation to the final toast.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              Placeholder: a second paragraph about your approach to planning
              and the experience you bring to Calgary and the surrounding area.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-block border-b border-accent pb-1 text-xs font-medium uppercase tracking-[0.18em] text-accent"
            >
              Our story
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center lg:py-32">
        <p aria-hidden className="font-serif text-7xl leading-none text-accent">
          &ldquo;
        </p>
        <blockquote className="font-serif text-3xl italic leading-snug md:text-4xl">
          Placeholder testimonial: a warm, specific sentence or two from a past
          client about how the day felt and how the planning was handled.
        </blockquote>
        <p className="mt-8 text-xs font-medium uppercase tracking-[0.25em] text-muted">
          Client Name &middot; Wedding &middot; Calgary
        </p>
      </section>

      {/* Consultation CTA band */}
      <section className="bg-accent text-paper">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-6 py-20 text-center lg:py-24">
          <h2 className="font-serif text-4xl leading-tight md:text-5xl">
            Let&rsquo;s plan something worth remembering
          </h2>
          <p className="mt-4 max-w-xl text-paper/80">
            Placeholder: tell us about your event and we&rsquo;ll set up a
            complimentary consultation.
          </p>
          <ButtonLink href="/contact" variant="light" className="mt-8">
            Book a Consultation
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
