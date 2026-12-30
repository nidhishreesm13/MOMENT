import { PLANNING_PILLARS } from "@/lib/constants/site-data";

export default function PlanningPage() {
  const launchCards = PLANNING_PILLARS.slice(0, 3);

  return (
    <section className="editorial-container section-padding space-y-12">
      <div className="max-w-2xl">
        <p className="eyebrow">Calm Organisation · Coming Soon</p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
          Wedding Planning
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
          A private workspace for couples and families to organise every detail
          of the celebration. Interactive planning tools are coming soon.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {launchCards.map((card) => (
          <div
            key={card.number}
            className="hairline flex flex-col justify-between rounded-2xl bg-white p-7 shadow-card"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-3xl font-medium text-gold">
                  {card.number}
                </span>
                <span className="rounded-full border border-gold/50 bg-gold/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                  Coming Soon
                </span>
              </div>
              <h2 className="mt-4 font-serif text-3xl font-medium text-royal">
                {card.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {card.description}
              </p>
            </div>
            <p className="mt-6 border-t border-beige/70 pt-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              Coming Soon
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
