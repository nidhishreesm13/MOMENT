"use client";

import { useActionState } from "react";
import {
  adminReviewClaimAction,
  type AdminActionResult,
} from "@/lib/actions/admin-phase3";

const empty: AdminActionResult = {};

export function AdminClaimActions({ claimId }: { claimId: string }) {
  const [state, action, pending] = useActionState(adminReviewClaimAction, empty);

  return (
    <div className="mt-3 space-y-2 border-t border-beige/70 pt-3">
      <div className="flex flex-wrap gap-2">
        <form action={action}>
          <input type="hidden" name="claimId" value={claimId} />
          <input type="hidden" name="action" value="approve" />
          <input type="hidden" name="adminNotes" value="Ownership verified by admin" />
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-royal px-3 py-1 text-[11px] font-medium text-ivory hover:bg-royal-dark disabled:opacity-50"
          >
            Approve Claim
          </button>
        </form>
        <form action={action}>
          <input type="hidden" name="claimId" value={claimId} />
          <input type="hidden" name="action" value="reject" />
          <input type="hidden" name="adminNotes" value="Insufficient ownership proof" />
          <button
            type="submit"
            disabled={pending}
            className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-medium text-red-800 hover:bg-red-100 disabled:opacity-50"
          >
            Reject Claim
          </button>
        </form>
      </div>
      {state.error && <p className="text-[11px] text-red-700">{state.error}</p>}
      {state.success && <p className="text-[11px] text-royal">{state.success}</p>}
    </div>
  );
}
