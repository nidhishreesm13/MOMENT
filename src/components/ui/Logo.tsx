import Link from "next/link";

type LogoProps = {
  className?: string;
  invert?: boolean;
};

/** Temporary typographic wordmark until final logo asset is added to docs/references. */
export function Logo({ className = "", invert = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex items-baseline gap-1.5 select-none group ${className}`}
      aria-label="MOMENT Home"
    >
      <span
        className={`font-serif text-[26px] font-semibold tracking-[0.18em] leading-none transition-colors ${
          invert ? "text-ivory" : "text-royal"
        }`}
      >
        MOMENT
      </span>
      <span
        className={`h-1.5 w-1.5 rounded-full bg-gold transition-transform duration-300 group-hover:scale-125`}
        aria-hidden="true"
      />
    </Link>
  );
}
