import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, CheckCircle2, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { HeroSearch } from "@/components/home/HeroSearch";
import { CategoryIcon } from "@/components/home/CategoryIcon";
import { EDITORIAL_MEDIA } from "@/lib/constants/editorial-media";
import {
  BANGALORE_ZONES,
  EXPANSION_REGIONS,
  PLANNING_PILLARS,
  TRIP_TYPES,
  VENDOR_CATEGORIES,
  WEDDING_IDEA_CATEGORIES,
} from "@/lib/constants/site-data";

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-beige/80 bg-ivory">
        <div className="editorial-container pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
            <div>
              <p className="eyebrow">Every Celebration, One Destination</p>
              <h1 className="mt-5 font-serif text-5xl font-medium leading-[1.04] tracking-tight text-royal sm:text-6xl lg:text-[68px]">
                Timeless Weddings,{" "}
                <span className="italic text-gold-dark">Thoughtfully</span>{" "}
                Curated.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-[17px]">
                Discover verified venues, artisans, and planners across
                Bengaluru and India. Compare transparently, shortlist effortlessly,
                and organise every ritual in one calm editorial destination.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button href="/#categories" variant="primary">
                  Explore Categories
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button href="/list-your-business" variant="outline">
                  List Your Business
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-beige pt-6 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-gold-dark" />
                  Admin-verified listings only
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-gold-dark" />
                  No fabricated reviews or prices
                </span>
                <span className="inline-flex items-center gap-2">
                  <Compass className="h-4 w-4 text-gold-dark" />
                  Launching in Bengaluru
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="hairline overflow-hidden rounded-editorial bg-beige/40 p-2.5 shadow-editorial">
                <EditorialImage
                  src={EDITORIAL_MEDIA.heroCourtyard.src}
                  alt={EDITORIAL_MEDIA.heroCourtyard.alt}
                  fallbackLabel="MOMENT Courtyard"
                  className="aspect-[16/11] w-full rounded-[0.95rem] lg:aspect-[4/3]"
                />
              </div>
              <div className="hairline mt-4 flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 shadow-card sm:absolute sm:-bottom-5 sm:left-6 sm:right-6 sm:mt-0">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
                    Editorial Standard
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-medium text-royal">
                    16 curated celebration categories
                  </p>
                </div>
                <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-powder/60 text-xs font-semibold text-royal sm:inline-flex">
                  16
                </span>
              </div>
            </div>
          </div>

          {/* Integrated Search Bar */}
          <div className="mt-14 lg:mt-20">
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="section-padding scroll-mt-20 bg-white">
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">The Directory</p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
                Vendor Categories
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              From heritage venues to pandits and bespoke invitations — every
              specialist required for an Indian celebration, organised in one
              place.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VENDOR_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/vendors?category=${category.slug}`}
                className="hairline group flex flex-col justify-between rounded-2xl bg-ivory/60 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:bg-white hover:shadow-card"
              >
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-powder/55 text-royal transition-colors group-hover:bg-royal group-hover:text-ivory">
                    <CategoryIcon icon={category.icon} />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-medium leading-snug text-royal">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {category.description}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-beige/70 pt-3.5 text-[11px] uppercase tracking-[0.16em] text-ink-subtle">
                  <span>Browse verified</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-gold/70" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Vendors — Honest Empty Editorial State */}
      <section className="section-padding border-y border-beige/80 bg-ivory">
        <div className="editorial-container">
          <div className="hairline grid items-center gap-10 rounded-editorial bg-white p-8 shadow-editorial sm:p-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="eyebrow">Verified Marketplace</p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
                Featured Vendors Are Being Verified
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                MOMENT never publishes unverified vendor data, placeholder
                prices, or fabricated reviews. Our first collection of approved
                Bengaluru venues and wedding specialists will appear here once
                each business completes verification and grants permission to
                publish.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/list-your-business" variant="primary">
                  Apply as a Founding Vendor
                </Button>
                <Button href="/login" variant="secondary">
                  Get Early Access
                </Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Verified Profiles", note: "Checked before going live" },
                { label: "Transparent Pricing", note: "Published by owners only" },
                { label: "Real Reviews Only", note: "Completed bookings only" },
                { label: "No Unverified Imports", note: "Held privately for review" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-beige/90 bg-ivory/80 p-5"
                >
                  <span className="block h-px w-8 bg-gold" aria-hidden="true" />
                  <h3 className="mt-3 font-serif text-xl font-medium text-royal">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section id="locations" className="section-padding scroll-mt-20 bg-white">
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Location Architecture</p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
                Starting in Bengaluru
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              Structured city-by-city and locality-by-locality so families can
              discover celebrations close to home or across destinations.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {BANGALORE_ZONES.map((zone) => (
              <div
                key={zone.zone}
                className="hairline rounded-2xl bg-ivory/70 p-6"
              >
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-dark">
                  <MapPin className="h-3.5 w-3.5" />
                  {zone.zone.replace(" Bengaluru", "")}
                </div>
                <h3 className="mt-2 font-serif text-2xl font-medium text-royal">
                  {zone.zone}
                </h3>
                <ul className="mt-4 space-y-2 border-t border-beige/70 pt-4 text-sm text-ink-muted">
                  {zone.areas.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-2.5 border-t border-beige pt-7">
            <span className="mr-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
              Expanding Next
            </span>
            {EXPANSION_REGIONS.map((city) => (
              <span
                key={city}
                className="rounded-full border border-beige bg-ivory px-3.5 py-1.5 text-xs text-royal"
              >
                {city}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Wedding Ideas Section */}
      <section
        id="ideas"
        className="section-padding scroll-mt-20 border-t border-beige/80 bg-ivory"
      >
        <div className="editorial-container">
          <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="hairline overflow-hidden rounded-editorial bg-white p-2.5 shadow-card">
              <EditorialImage
                src={EDITORIAL_MEDIA.ideasDecor.src}
                alt={EDITORIAL_MEDIA.ideasDecor.alt}
                fallbackLabel="Wedding Ideas & Inspiration"
                className="aspect-[4/3] w-full rounded-[0.95rem]"
              />
            </div>

            <div>
              <p className="eyebrow">Editorial Inspiration</p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
                Wedding Ideas &amp; Moodboards
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                Explore celebration themes and ceremony aesthetics. Saving and
                personal moodboards are coming soon.
              </p>

              <div className="mt-8 flex flex-wrap gap-2.5">
                {WEDDING_IDEA_CATEGORIES.map((idea) => (
                  <span
                    key={idea.slug}
                    className="rounded-full border border-beige bg-white px-4 py-2 text-xs font-medium tracking-wide text-royal"
                  >
                    {idea.label}
                  </span>
                ))}
              </div>

              <div className="mt-7">
                <Button href="/wedding-ideas" variant="outline">
                  Explore Wedding Ideas
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trips Section */}
      <section id="trips" className="section-padding scroll-mt-20 bg-white">
        <div className="editorial-container">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="eyebrow">Curated Journeys · Enquiries Opening Soon</p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
                Trips &amp; Destination Celebrations
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                Thoughtfully curated journeys for destination weddings,
                honeymoons, and pre-wedding getaways. Enquiries are opening
                soon.
              </p>

              <div className="mt-8 space-y-4">
                {TRIP_TYPES.map((trip) => (
                  <div
                    key={trip.title}
                    className="hairline flex flex-col justify-between gap-2 rounded-2xl bg-ivory/65 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-serif text-2xl font-medium text-royal">
                        {trip.title}
                      </h3>
                      <p className="mt-1 text-sm text-ink-muted">
                        {trip.description}
                      </p>
                    </div>
                    <span className="inline-flex w-fit shrink-0 rounded-full border border-gold/50 bg-gold/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                      {trip.tag}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-7">
                <Button href="/trips" variant="outline">
                  View Trips Preview
                </Button>
              </div>
            </div>

            <div className="hairline overflow-hidden rounded-editorial bg-ivory p-2.5 shadow-card">
              <EditorialImage
                src={EDITORIAL_MEDIA.tripsLakefront.src}
                alt={EDITORIAL_MEDIA.tripsLakefront.alt}
                fallbackLabel="Destination Journeys"
                className="aspect-[4/3] w-full rounded-[0.95rem]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Planning Tools Preview */}
      <section
        id="planning"
        className="section-padding scroll-mt-20 border-t border-beige/80 bg-ivory"
      >
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Calm Organisation · Coming Soon</p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
                Your Wedding Planning Suite
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                Keep checklists, budgets, and event schedules in one private
                workspace built for couples and families.
              </p>
            </div>
            <Button href="/planning" variant="outline" className="w-fit">
              Preview Planning
            </Button>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLANNING_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="hairline rounded-2xl bg-white p-6 shadow-card"
              >
                <span className="font-serif text-3xl font-medium text-gold">
                  {pillar.number}
                </span>
                <h3 className="mt-4 font-serif text-2xl font-medium text-royal">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Editorial CTA */}
      <section className="section-padding bg-white">
        <div className="editorial-container">
          <div className="hairline rounded-editorial bg-powder/35 px-6 py-14 text-center sm:px-12 sm:py-20">
            <p className="eyebrow">Begin With MOMENT</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-serif text-4xl font-medium text-royal sm:text-5xl">
              Building India&apos;s Most Trusted Celebration Directory
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              Whether you are planning an intimate gathering or showcasing your
              venue or studio, MOMENT starts with clarity, privacy, and
              verified craftsmanship.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Button href="/vendors" variant="primary">
                Browse Vendors
              </Button>
              <Button href="/list-your-business" variant="outline">
                List Your Business
              </Button>
            </div>
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/#hero-search"
              className="text-xs font-medium uppercase tracking-[0.18em] text-royal/70 transition-colors hover:text-royal"
            >
              Back to Search ↑
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
