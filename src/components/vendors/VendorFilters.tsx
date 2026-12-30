"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { PublicCategory, PublicLocation } from "@/lib/queries/public-vendors";

type VendorFiltersProps = {
  categories: PublicCategory[];
  locations: PublicLocation[];
  initial: {
    q: string;
    category: string;
    locality: string;
    budget: string;
    capacity: string;
  };
};

export function VendorFilters({ categories, locations, initial }: VendorFiltersProps) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q);
  const [category, setCategory] = useState(initial.category);
  const [locality, setLocality] = useState(initial.locality);
  const [budget, setBudget] = useState(initial.budget);
  const [capacity, setCapacity] = useState(initial.capacity);

  const filterableLocations = locations.filter(
    (l) => l.level === "locality" || l.level === "city"
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category) params.set("category", category);
    if (locality) params.set("locality", locality);
    if (budget.trim()) params.set("budget", budget.trim());
    if (capacity.trim()) params.set("capacity", capacity.trim());
    const qs = params.toString();
    router.push(qs ? `/vendors?${qs}` : "/vendors");
  }

  function handleReset() {
    setQ("");
    setCategory("");
    setLocality("");
    setBudget("");
    setCapacity("");
    router.push("/vendors");
  }

  const hasFilters = Boolean(q || category || locality || budget || capacity);
  const inputClass =
    "mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-3.5 py-2.5 text-sm text-ink focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder";
  const labelClass =
    "block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle";

  return (
    <form
      onSubmit={handleSubmit}
      className="hairline rounded-editorial bg-white p-5 shadow-card sm:p-6"
      aria-label="Filter verified vendors"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-royal">
          <SlidersHorizontal className="h-3.5 w-3.5 text-gold-dark" />
          Search &amp; Filters
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-royal"
          >
            <X className="h-3.5 w-3.5" />
            Clear all
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="filter-q" className={labelClass}>
            Keyword
          </label>
          <input
            id="filter-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name or description"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-category" className={labelClass}>
            Category
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-locality" className={labelClass}>
            City / Locality
          </label>
          <select
            id="filter-locality"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className={inputClass}
          >
            <option value="">All locations</option>
            {filterableLocations.map((loc) => (
              <option key={loc.id} value={loc.slug}>
                {loc.name} ({loc.level})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-budget" className={labelClass}>
            Max Budget (INR)
          </label>
          <input
            id="filter-budget"
            type="number"
            min={1}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. 2000"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-capacity" className={labelClass}>
            Min Guests
          </label>
          <input
            id="filter-capacity"
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="e.g. 300"
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-royal px-6 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-royal-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <Search className="h-4 w-4" />
          Apply Filters
        </button>
      </div>
    </form>
  );
}
