import Link from "next/link";
import { navLinks } from "@/lib/site";
import { ButtonLink } from "./button-link";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export function SiteHeader() {
  return (
    <header className="relative border-b border-stone/60 bg-paper">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Logo />

        <nav className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-medium uppercase tracking-[0.18em] text-ink/80 transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
          <ButtonLink href="/contact" className="px-5! py-3!">
            Book a Consultation
          </ButtonLink>
        </nav>

        <MobileNav />
      </div>
    </header>
  );
}
