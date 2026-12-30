"use client";

import { useState } from "react";

type EditorialImageProps = {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
};

/**
 * Renders editorial photography with a serene light-luxury gradient fallback
 * so the layout never looks broken offline or before final photography is supplied.
 */
export function EditorialImage({
  src,
  alt,
  className = "",
  fallbackLabel,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-powder/70 via-ivory to-beige p-6 text-center ${className}`}
      >
        <span className="h-px w-10 bg-gold" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-3 font-serif text-lg text-royal/80">
            {fallbackLabel}
          </span>
        )}
        <span className="mt-1 text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
          Editorial Photography Slot
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
}
