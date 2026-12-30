import { EditorialImage } from "@/components/ui/EditorialImage";
import { EDITORIAL_MEDIA } from "@/lib/constants/editorial-media";
import { WEDDING_IDEA_CATEGORIES } from "@/lib/constants/site-data";

export default function WeddingIdeasPage() {
  return (
    <section className="editorial-container section-padding space-y-12">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="eyebrow">Editorial Inspiration</p>
          <h1 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
            Wedding Ideas &amp; Moodboards
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            Browse curated categories for every ritual and celebration detail.
            Saving ideas and creating personal moodboards are coming soon.
          </p>
          <span className="mt-5 inline-flex rounded-full border border-gold/50 bg-gold/15 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
            Saving &amp; Moodboards · Coming Soon
          </span>
        </div>

        <div className="hairline overflow-hidden rounded-editorial bg-white p-2.5 shadow-editorial">
          <EditorialImage
            src={EDITORIAL_MEDIA.ideasDecor.src}
            alt={EDITORIAL_MEDIA.ideasDecor.alt}
            fallbackLabel="Wedding Ideas & Inspiration"
            className="aspect-[4/3] w-full rounded-[0.95rem]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WEDDING_IDEA_CATEGORIES.map((idea) => (
          <div
            key={idea.slug}
            className="hairline flex flex-col justify-between rounded-2xl bg-white p-6 shadow-card"
          >
            <div>
              <span className="block h-px w-8 bg-gold" aria-hidden="true" />
              <h2 className="mt-4 font-serif text-3xl font-medium text-royal">
                {idea.label}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Curated {idea.label.toLowerCase()} inspiration and editorial
                boards.
              </p>
            </div>
            <p className="mt-6 border-t border-beige/70 pt-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              Saving &amp; Moodboards · Coming Soon
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
