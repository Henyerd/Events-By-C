import Link from "next/link";
import { navLinks, siteConfig } from "@/lib/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-umber text-paper">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-3 lg:px-10">
        <div className="space-y-4">
          <Logo light />
          <p className="type-small max-w-xs text-paper/60">
            {siteConfig.tagline}. Wedding, corporate and milestone events,
            coordinated on your behalf.
          </p>
        </div>

        <nav className="space-y-3">
          <p className="type-label text-paper/50">
            Explore
          </p>
          {[{ href: "/", label: "Home" }, ...navLinks].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="type-small block text-paper/85 hover:text-paper"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="type-small space-y-3 text-paper/85">
          <p className="type-label text-paper/50">
            Contact
          </p>
          <p>
            <a href={`mailto:${siteConfig.email}`} className="hover:text-paper">
              {siteConfig.email}
            </a>
          </p>
          <p>
            <a href={`tel:${siteConfig.phoneTel}`} className="hover:text-paper">
              {siteConfig.phone}
            </a>
          </p>
          <p>{siteConfig.location}</p>
        </div>
      </div>

      <div className="border-t border-paper/10 px-6 py-6 text-center type-small text-paper/50">
        &copy; 2026 {siteConfig.name}. All rights reserved.
        <span aria-hidden className="mx-2">
          &middot;
        </span>
        <Link href="/login" className="underline-offset-4 hover:text-paper hover:underline">
          Log in
        </Link>
      </div>
    </footer>
  );
}
