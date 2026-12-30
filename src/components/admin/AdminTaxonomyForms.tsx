"use client";

import { useActionState } from "react";
import {
  adminCreateCategoryAction,
  adminCreateLocationAction,
  type AdminActionResult,
} from "@/lib/actions/admin-phase3";
import { Button } from "@/components/ui/Button";

const empty: AdminActionResult = {};

export function AdminTaxonomyForms({
  parentLocations,
}: {
  parentLocations: { id: string; name: string; level: string }[];
}) {
  const [catState, catAction, catPending] = useActionState(
    adminCreateCategoryAction,
    empty
  );
  const [locState, locAction, locPending] = useActionState(
    adminCreateLocationAction,
    empty
  );

  const inputClass =
    "w-full rounded-xl border border-beige bg-ivory/60 px-3 py-2 text-xs text-ink focus:border-royal focus:bg-white focus:outline-none";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form action={catAction} className="hairline space-y-3 rounded-2xl bg-white p-5">
        <h3 className="font-serif text-2xl font-medium text-royal">Add Category</h3>
        <input name="name" required placeholder="Category name" className={inputClass} />
        <input name="slug" required placeholder="category-slug" className={inputClass} />
        <input name="description" placeholder="Short description (optional)" className={inputClass} />
        <input name="sortOrder" type="number" min={0} defaultValue={0} className={inputClass} />
        {catState.error && <p className="text-xs text-red-700">{catState.error}</p>}
        {catState.success && <p className="text-xs text-royal">{catState.success}</p>}
        <Button type="submit" variant="secondary" disabled={catPending} className="px-4 py-2 text-xs">
          {catPending ? "Adding..." : "Add Category"}
        </Button>
      </form>

      <form action={locAction} className="hairline space-y-3 rounded-2xl bg-white p-5">
        <h3 className="font-serif text-2xl font-medium text-royal">Add Location</h3>
        <input name="name" required placeholder="Location name" className={inputClass} />
        <input name="slug" required placeholder="location-slug" className={inputClass} />
        <select name="level" required className={inputClass}>
          <option value="locality">locality</option>
          <option value="zone">zone</option>
          <option value="city">city</option>
          <option value="state">state</option>
          <option value="country">country</option>
        </select>
        <select name="parentId" className={inputClass}>
          <option value="">No parent (root country only)</option>
          {parentLocations.map((loc) => (
            <option key={loc.id} value={loc.id}>
              {loc.name} ({loc.level})
            </option>
          ))}
        </select>
        {locState.error && <p className="text-xs text-red-700">{locState.error}</p>}
        {locState.success && <p className="text-xs text-royal">{locState.success}</p>}
        <Button type="submit" variant="secondary" disabled={locPending} className="px-4 py-2 text-xs">
          {locPending ? "Adding..." : "Add Location"}
        </Button>
      </form>
    </div>
  );
}
