import Link from "next/link";
import { siteConfig } from "@/lib/site";

// Logo lockup: a monogram in a thin circle plus the wordmark. It is a brand
// mark rather than text, so it sits outside the type scale on purpose.
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-3 ${light ? "text-paper" : "text-ink"}`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current font-serif text-xl leading-none">
        C
      </span>
      <span className="font-serif text-xl uppercase tracking-[0.2em]">
        {siteConfig.name}
      </span>
    </Link>
  );
}
