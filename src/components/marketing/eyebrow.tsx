// Small uppercase label that sits above a section heading.
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="type-eyebrow text-accent">
      {children}
    </p>
  );
}
