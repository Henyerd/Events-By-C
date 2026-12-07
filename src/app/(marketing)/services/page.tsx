import type { Metadata } from "next";
import { ButtonLink } from "@/components/marketing/button-link";
import { CtaBand } from "@/components/marketing/cta-band";
import { Eyebrow } from "@/components/marketing/eyebrow";
import { Transparency } from "@/components/marketing/transparency";
import { ImagePlaceholder } from "@/components/marketing/image-placeholder";
import { processSteps, services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Wedding, corporate and milestone event coordination in Calgary, Alberta. We find your venue and suppliers, manage them for you, and hold them to what they promised.",
};

// Same rotating neutral tones the home page uses for service photos.
const tones = ["bg-stone", "bg-[#c9bba9]", "bg-sand"];

export default function ServicesPage() {
  return (
    <>
      {/* Page header */}
      <section className="mx-auto max-w-7xl px-6 pb-8 pt-20 lg:px-10 lg:pt-28">
        <Eyebrow>Services</Eyebrow>
        <h1 className="type-h1 mt-4 max-w-3xl">
          Every detail, <em className="font-normal italic">held</em> with care
        </h1>
        <p className="type-lead mt-8 max-w-2xl text-muted">
          We coordinate weddings, corporate events and milestone celebrations
          across Calgary and the surrounding area. We don&rsquo;t own a venue
          and we don&rsquo;t provide catering or rentals. We work for you:
          finding the right people for your event, managing them on your
          behalf, and making sure they deliver what they promised.
        </p>
      </section>

      {/* One section per service. The id matches the links on the home page. */}
      {services.map((service, i) => {
        const flip = i % 2 === 1;
        return (
          <section
            key={service.slug}
            id={service.slug}
            className={i % 2 === 1 ? "bg-sand" : ""}
          >
            <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 py-20 md:grid-cols-2 md:gap-20 lg:px-10 lg:py-28">
              <ImagePlaceholder
                label={service.title}
                className={`aspect-[4/5] text-ink ${tones[i % tones.length]} ${
                  flip ? "md:order-last" : ""
                }`}
              />
              <div>
                <p className="type-numeral text-muted">
                  {service.number}
                </p>
                <h2 className="type-h2 mt-1">
                  {service.title}
                </h2>
                <p className="type-body mt-6 text-muted">
                  {service.description}
                </p>

                <h3 className="type-eyebrow mt-10 text-accent">
                  What&rsquo;s included
                </h3>
                <ul className="mt-4 border-t border-stone">
                  {service.includes.map((item) => (
                    <li
                      key={item}
                      className="type-body flex gap-4 border-b border-stone py-3.5"
                    >
                      <span aria-hidden className="mt-0.5 text-accent">
                        &mdash;
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <p className="type-body mt-6 text-muted">
                  <span className="font-medium text-ink">Ideal for: </span>
                  {service.idealFor}
                </p>
                <ButtonLink href="/contact" className="mt-8">
                  Enquire about this
                </ButtonLink>
              </div>
            </div>
          </section>
        );
      })}

      <Transparency />

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="max-w-2xl">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="type-h2 mt-4">
            From first hello to the last toast
          </h2>
        </div>
        <ol className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {processSteps.map((step) => (
            <li key={step.number} className="border-t border-stone pt-6">
              <p className="type-numeral text-accent">
                {step.number}
              </p>
              <h3 className="type-h3 mt-2">{step.title}</h3>
              <p className="type-body mt-3 text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <CtaBand
        title="Not sure which fits? Let’s talk it through"
        body="Tell us what you’re planning and we’ll reply within one business day to set up a conversation."
      />
    </>
  );
}
