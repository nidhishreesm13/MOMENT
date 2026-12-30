"use client";

import { useState } from "react";
import { MapPin, Search, Calendar, Sparkles } from "lucide-react";
import {
  BANGALORE_ZONES,
  VENDOR_CATEGORIES,
} from "@/lib/constants/site-data";

export function HeroSearch() {
  const [city, setCity] = useState("Bengaluru");
  const [category, setCategory] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const localities = BANGALORE_ZONES.flatMap((z) => z.areas);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const chosenCat = category || "all vendors";
    const chosenDate = eventDate ? ` for ${eventDate}` : "";
    setFeedback(
      `Search preview captured: ${chosenCat} in ${city}${chosenDate}. Live database search and verified vendor results launch in Phase 4.`
    );
  }

  return (
    <div id="hero-search" className="scroll-mt-28">
      <form
        onSubmit={handleSubmit}
        className="hairline grid gap-3 rounded-2xl bg-white p-3 shadow-editorial sm:grid-cols-2 lg:grid-cols-[1.2fr_1.3fr_1fr_auto] lg:items-center lg:rounded-full lg:p-2.5"
      >
        <label className="flex items-center gap-3 rounded-xl px-4 py-2.5 transition-colors focus-within:bg-ivory lg:rounded-full">
          <MapPin className="h-4 w-4 shrink-0 text-gold-dark" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              City or Area
            </span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="City or locality"
              className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            >
              <option value="Bengaluru">Bengaluru (All Areas)</option>
              {localities.map((area) => (
                <option key={area} value={`${area}, Bengaluru`}>
                  {area}, Bengaluru
                </option>
              ))}
            </select>
          </div>
        </label>

        <label className="flex items-center gap-3 rounded-xl px-4 py-2.5 transition-colors focus-within:bg-ivory lg:border-l lg:border-beige lg:rounded-none">
          <Sparkles className="h-4 w-4 shrink-0 text-gold-dark" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              Category
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Vendor category"
              className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            >
              <option value="">All 16 Categories</option>
              {VENDOR_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </label>

        <label className="flex items-center gap-3 rounded-xl px-4 py-2.5 transition-colors focus-within:bg-ivory lg:border-l lg:border-beige lg:rounded-none">
          <Calendar className="h-4 w-4 shrink-0 text-gold-dark" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              Event Date
            </span>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              aria-label="Preferred event date"
              className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            />
          </div>
        </label>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-royal px-7 text-sm font-medium tracking-wide text-ivory transition-colors hover:bg-royal-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:col-span-2 lg:col-span-1"
        >
          <Search className="h-4 w-4" />
          <span>Explore</span>
        </button>
      </form>

      {feedback && (
        <p
          role="status"
          className="mt-3 rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-center text-xs text-royal"
        >
          {feedback}
        </p>
      )}
    </div>
  );
}
