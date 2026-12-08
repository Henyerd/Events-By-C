import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/marketing/button-link";
import { CtaBand } from "@/components/marketing/cta-band";
import { Eyebrow } from "@/components/marketing/eyebrow";
import { Transparency } from "@/components/marketing/transparency";
import { Photo } from "@/components/marketing/photo";
import { photos, services } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      {/* Hero: full-width photo with the headline over it */}
      <section className="relative flex min-h-[78svh] items-end bg-umber text-paper">
        <Image
          src={photos.hero.src}
          alt={photos.hero.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* Keeps the white text readable without flattening the photo: a soft
            shade from the bottom, and one from the left where the text sits. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-umber/80 via-umber/35 to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-umber/60 via-umber/20 to-transparent md:from-umber/55 md:via-transparent"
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
          {services.map((service) => (
            <Link
              key={service.slug}
              href={`/services#${service.slug}`}
              className="group block"
            >
              <Photo
                src={service.image.src}
                alt={service.image.alt}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/5] transition-opacity group-hover:opacity-90"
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
          <Photo
            src={photos.story.src}
            alt={photos.story.alt}
            sizes="(min-width: 768px) 45vw, 100vw"
            className="aspect-[4/5]"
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
              Events by C is built on that. We don&rsquo;t own a venue and we
              don&rsquo;t sell you food. We find the right people for your
              event, and we make sure they deliver what they said they would.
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
