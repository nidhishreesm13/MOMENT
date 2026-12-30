"use client";

import { useActionState } from "react";
import {
  submitClaimRequestAction,
  type ActionResult,
} from "@/lib/actions/vendor-onboarding";
import { Button } from "@/components/ui/Button";

type ClaimableListing = {
  id: string;
  business_name: string;
  raw_locality: string | null;
};

const emptyState: ActionResult = {};

export function ClaimForm({ listings }: { listings: ClaimableListing[] }) {
  const [state, formAction, isPending] = useActionState(
    submitClaimRequestAction,
    emptyState
  );

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-3.5 py-2.5 text-sm text-ink focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder";
  const labelClass =
    "block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle";

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="claim-vendor" className={labelClass}>
          Select Imported Listing *
        </label>
        <select id="claim-vendor" name="vendorId" required className={inputClass}>
          <option value="">Choose a listing to claim</option>
          {listings.map((item) => (
            <option key={item.id} value={item.id}>
              {item.business_name}
              {item.raw_locality ? ` — ${item.raw_locality}` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="claim-email" className={labelClass}>
            Official Business Email *
          </label>
          <input id="claim-email" name="businessEmail" type="email" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="claim-phone" className={labelClass}>
            Official Business Phone *
          </label>
          <input id="claim-phone" name="businessPhone" required className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="claim-notes" className={labelClass}>
          Ownership Proof Notes *
        </label>
        <textarea
          id="claim-notes"
          name="proofNotes"
          rows={4}
          required
          minLength={10}
          placeholder="Describe your role, GST/registration details, or domain email that verifies ownership."
          className={inputClass}
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal">
          {state.success}
        </p>
      )}

      <Button type="submit" variant="primary" disabled={isPending}>
        {isPending ? "Submitting Claim..." : "Request Ownership Claim"}
      </Button>
    </form>
  );
}
