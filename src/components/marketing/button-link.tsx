import Link from "next/link";

const variants = {
  primary: "bg-accent text-paper hover:bg-accent-dark",
  light: "bg-paper text-accent hover:bg-sand",
  outline: "border border-paper/70 text-paper hover:bg-paper/10",
};

type Props = {
  href: string;
  variant?: keyof typeof variants;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
}: Props) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
