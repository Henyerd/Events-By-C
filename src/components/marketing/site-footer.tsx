import Link from "next/link";
import { navLinks, siteConfig } from "@/lib/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-umber text-paper">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-3 lg:px-10">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed text-paper/60">
            {siteConfig.tagline}. Wedding, corporate and milestone events.
          </p>
        </div>

        <nav className="space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-paper/50">
            Explore
          </p>
          {[{ href: "/", label: "Home" }, ...navLinks].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block text-sm text-paper/85 hover:text-paper"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="space-y-3 text-sm text-paper/85">
          <p className="text-xs uppercase tracking-[0.2em] text-paper/50">
            Contact
          </p>
          <p>{siteConfig.email}</p>
          <p>{siteConfig.phone}</p>
          <p>{siteConfig.location}</p>
        </div>
      </div>

      <div className="border-t border-paper/10 px-6 py-6 text-center text-xs text-paper/50">
        &copy; 2026 {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
