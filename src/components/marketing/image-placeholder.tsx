type Props = {
  label: string;
  className?: string;
};

// A solid colour block that marks where a photo will go.
export function ImagePlaceholder({ label, className = "" }: Props) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`flex items-end p-4 ${className}`}
    >
      <span className="text-[10px] uppercase tracking-[0.2em] opacity-60">
        Photo: {label}
      </span>
    </div>
  );
}
