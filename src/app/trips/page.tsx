import { EditorialImage } from "@/components/ui/EditorialImage";
import { EDITORIAL_MEDIA } from "@/lib/constants/editorial-media";
import { TRIP_TYPES } from "@/lib/constants/site-data";

export default function TripsPage() {
  return (
    <section className="editorial-container section-padding space-y-12">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="eyebrow">Curated Journeys</p>
          <h1 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
            Trips &amp; Destination Celebrations
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            Thoughtfully shaped travel themes for destination weddings,
            honeymoons, and pre-wedding getaways. Enquiries are opening soon.
          </p>
          <span className="mt-5 inline-flex rounded-full border border-gold/50 bg-gold/15 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
            Enquiries opening soon
          </span>
        </div>

        <div className="hairline overflow-hidden rounded-editorial bg-white p-2.5 shadow-editorial">
          <EditorialImage
            src={EDITORIAL_MEDIA.tripsLakefront.src}
            alt={EDITORIAL_MEDIA.tripsLakefront.alt}
            fallbackLabel="Destination Journeys"
            className="aspect-[4/3] w-full rounded-[0.95rem]"
          />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {TRIP_TYPES.map((trip) => (
          <div
            key={trip.title}
            className="hairline flex flex-col justify-between rounded-2xl bg-white p-7 shadow-card"
          >
            <div>
              <span className="inline-flex rounded-full border border-gold/50 bg-gold/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                Enquiries opening soon
              </span>
              <h2 className="mt-4 font-serif text-3xl font-medium text-royal">
                {trip.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {trip.description}
              </p>
            </div>
            <p className="mt-6 border-t border-beige/70 pt-3.5 text-xs text-ink-subtle">
              Enquiry-only preview — no online booking or pricing yet.
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
