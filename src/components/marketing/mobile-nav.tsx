"use client";

import Link from "next/link";
import { useState } from "react";
import { navLinks } from "@/lib/site";

// Menu button and dropdown panel for small screens.
export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
        className="px-1 py-2 text-xs font-medium uppercase tracking-[0.18em]"
      >
        {open ? "Close" : "Menu"}
      </button>

      {open && (
        <nav
          id="mobile-menu"
          className="absolute inset-x-0 top-20 z-20 flex flex-col gap-1 border-b border-stone/60 bg-paper px-6 pb-6 pt-2"
        >
          {[...navLinks, { href: "/contact", label: "Book a Consultation" }].map(
            (link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-3 font-serif text-2xl"
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
      )}
    </div>
  );
}
