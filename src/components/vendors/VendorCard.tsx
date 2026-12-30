import Link from "next/link";
import { MapPin, Users, ShieldCheck } from "lucide-react";
import { EditorialImage } from "@/components/ui/EditorialImage";
import {
  formatGuestCapacity,
  formatVendorPriceSummary,
  getPublicVendorMediaUrl,
} from "@/lib/utils/vendor-format";
import type { PublicVendorSummary } from "@/lib/queries/public-vendors";

export function VendorCard({ vendor }: { vendor: PublicVendorSummary }) {
  const imageUrl = getPublicVendorMediaUrl(vendor.cover_image_path);
  const priceLabel = formatVendorPriceSummary(vendor);
  const capacityLabel = formatGuestCapacity(
    vendor.guest_capacity_min,
    vendor.guest_capacity_max
  );

  return (
    <Link
      href={`/vendors/${vendor.slug}`}
      className="hairline group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-editorial"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-ivory">
        <EditorialImage
          src={imageUrl}
          alt={vendor.cover_image_alt ?? vendor.business_name}
          fallbackLabel={vendor.business_name}
          className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-royal shadow-sm">
          <ShieldCheck className="h-3 w-3 text-gold-dark" />
          Verified
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {vendor.category_name && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
            {vendor.category_name}
          </p>
        )}

        <h2 className="mt-1.5 font-serif text-2xl font-medium leading-snug text-royal group-hover:text-royal-light">
          {vendor.business_name}
        </h2>

        <div className="mt-2.5 space-y-1.5 text-xs text-ink-muted">
          {vendor.location_name && (
            <p className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
              <span>{vendor.location_name}</span>
            </p>
          )}
          {capacityLabel && (
            <p className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
              <span>{capacityLabel}</span>
            </p>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-beige/70 pt-4 text-sm">
          <span className="font-medium text-royal">{priceLabel}</span>
          <span className="text-xs font-medium text-gold-dark transition-transform group-hover:translate-x-0.5">
            View profile →
          </span>
        </div>
      </div>
    </Link>
  );
}
