import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  // What the browser should expect the displayed width to be, so next/image
  // downloads a right-sized file (e.g. "(min-width: 768px) 33vw, 100vw").
  sizes: string;
  priority?: boolean; // set on the one image visible above the fold
  className?: string; // gives the frame its shape, e.g. "aspect-[4/5]"
};

// A photo in a fixed-shape frame. next/image serves it resized, in a modern
// format (AVIF/WebP) and lazy-loaded; the sand colour shows while it loads.
export function Photo({ src, alt, sizes, priority = false, className = "" }: Props) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
