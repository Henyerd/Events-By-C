import { ButtonLink } from "./button-link";

type Props = {
  title: string;
  body: string;
};

// Full-width clay band that ends a page with the consultation call to action.
export function CtaBand({ title, body }: Props) {
  return (
    <section className="bg-accent text-paper">
      <div className="mx-auto flex max-w-4xl flex-col items-center px-6 py-20 text-center lg:py-24">
        <h2 className="type-h2">{title}</h2>
        <p className="type-body mt-4 max-w-xl text-paper/80">{body}</p>
        <ButtonLink href="/contact" variant="light" className="mt-8">
          Book a Consultation
        </ButtonLink>
      </div>
    </section>
  );
}
