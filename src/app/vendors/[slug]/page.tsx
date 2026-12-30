import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BedDouble, MapPin, ShieldCheck, Users } from "lucide-react";
import { getCurrentSession } from "@/lib/auth/guards";
import { Button } from "@/components/ui/Button";
import { EnquiryVisitForms } from "@/components/vendors/EnquiryVisitForms";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { getPublicVendorBySlug } from "@/lib/queries/public-vendors";
import {
  formatGuestCapacity,
  formatInr,
  getPublicVendorMediaUrl,
} from "@/lib/utils/vendor-format";

export default async function VendorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [vendor, session] = await Promise.all([
    getPublicVendorBySlug(slug),
    getCurrentSession(),
  ]);

  if (!vendor) {
    notFound();
  }

  const capacityLabel = formatGuestCapacity(
    vendor.guest_capacity_min,
    vendor.guest_capacity_max
  );
  const startingPrice = formatInr(vendor.starting_price);
  const vegPrice = formatInr(vendor.veg_price_per_plate);
  const nonvegPrice = formatInr(vendor.nonveg_price_per_plate);
  const hasAnyPrice = Boolean(startingPrice || vegPrice || nonvegPrice);

  const coverUrl = getPublicVendorMediaUrl(vendor.cover_image_path);
  const extraImages = vendor.images.slice(1);

  return (
    <article className="editorial-container section-padding space-y-10">
      <div>
        <Link
          href="/vendors"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-royal/75 hover:text-royal"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Vendors
        </Link>
      </div>

      {/* Hero Gallery + Overview */}
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="space-y-4">
          <div className="hairline overflow-hidden rounded-editorial bg-white p-2.5 shadow-editorial">
            <EditorialImage
              src={coverUrl}
              alt={vendor.cover_image_alt ?? vendor.business_name}
              fallbackLabel={vendor.business_name}
              className="aspect-[16/10] w-full rounded-[0.95rem]"
            />
          </div>

          {extraImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {extraImages.map((img) => (
                <div
                  key={img.id}
                  className="hairline overflow-hidden rounded-2xl bg-white p-1.5"
                >
                  <EditorialImage
                    src={getPublicVendorMediaUrl(img.storage_path)}
                    alt={img.alt_text ?? vendor.business_name}
                    fallbackLabel="Gallery Photo"
                    className="aspect-[4/3] w-full rounded-xl"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Card — hides unbuilt enquiry/booking/review/shortlist actions */}
        <div className="hairline rounded-editorial bg-white p-7 shadow-editorial sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {vendor.category_name && (
              <span className="eyebrow">{vendor.category_name}</span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-powder/55 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-royal">
              <ShieldCheck className="h-3 w-3 text-gold-dark" />
              Verified
            </span>
          </div>

          <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-royal sm:text-5xl">
            {vendor.business_name}
          </h1>

          {(vendor.location_name || vendor.address) && (
            <div className="mt-4 flex items-start gap-2 text-sm text-ink-muted">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
              <div>
                {vendor.location_name && (
                  <p className="font-medium text-ink">{vendor.location_name}</p>
                )}
                {vendor.address && <p className="mt-0.5">{vendor.address}</p>}
              </div>
            </div>
          )}

          {/* Key Facts */}
          {(capacityLabel || vendor.rooms_count != null) && (
            <div className="mt-6 grid gap-3 border-t border-beige pt-5 sm:grid-cols-2">
              {capacityLabel && (
                <div className="rounded-xl bg-ivory/75 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                    Guest Capacity
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-royal">
                    <Users className="h-3.5 w-3.5 text-gold-dark" />
                    {capacityLabel}
                  </p>
                </div>
              )}
              {vendor.rooms_count != null && (
                <div className="rounded-xl bg-ivory/75 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                    Rooms
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-royal">
                    <BedDouble className="h-3.5 w-3.5 text-gold-dark" />
                    {vendor.rooms_count}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Pricing Section */}
          <div className="mt-6 border-t border-beige pt-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
              Pricing
            </h2>
            {hasAnyPrice ? (
              <dl className="mt-3 space-y-2 text-sm">
                {startingPrice && (
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">Starting package</dt>
                    <dd className="font-semibold text-royal">{startingPrice}</dd>
                  </div>
                )}
                {vegPrice && (
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">Veg per plate</dt>
                    <dd className="font-semibold text-royal">{vegPrice}</dd>
                  </div>
                )}
                {nonvegPrice && (
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">Non-veg per plate</dt>
                    <dd className="font-semibold text-royal">{nonvegPrice}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-2 font-serif text-2xl font-medium text-royal">
                Price on request
              </p>
            )}
          </div>

          {vendor.venue_types && vendor.venue_types.length > 0 && (
            <div className="mt-6 border-t border-beige pt-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
                Spaces &amp; Formats
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {vendor.venue_types.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-beige bg-ivory px-3 py-1 text-xs text-royal"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Editorial Description */}
      {vendor.description && (
        <section className="hairline rounded-editorial bg-white p-7 shadow-card sm:p-10">
          <p className="eyebrow">About</p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-royal">
            {vendor.business_name}
          </h2>
          <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            {vendor.description}
          </p>
        </section>
      )}

      {/* Enquiries & Visit Requests (login required + consent) */}
      {session ? (
        <EnquiryVisitForms
          vendorId={vendor.id}
          vendorSlug={vendor.slug}
          defaultName={session.profile?.full_name}
          defaultEmail={session.email}
        />
      ) : (
        <section className="hairline rounded-editorial bg-white p-7 text-center shadow-card sm:p-10">
          <p className="eyebrow">Enquiries &amp; Visits</p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-royal">
            Sign in to enquire or request a visit
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            To protect your privacy, enquiries and visit requests require an
            account and explicit consent before contact details are shared.
          </p>
          <div className="mt-6">
            <Button href={`/login?next=${encodeURIComponent(`/vendors/${vendor.slug}`)}`} variant="primary">
              Sign In to Continue
            </Button>
          </div>
        </section>
      )}
    </article>
  );
}
