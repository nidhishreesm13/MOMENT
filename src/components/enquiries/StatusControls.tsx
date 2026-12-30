"use client";

import { useActionState } from "react";
import {
  updateEnquiryStatusAction,
  updateVisitStatusAction,
  type EnquiryActionState,
} from "@/lib/actions/enquiries";

const empty: EnquiryActionState = {};

export function EnquiryStatusControl({
  enquiryId,
  currentStatus,
}: {
  enquiryId: string;
  currentStatus: string;
}) {
  const [state, action, pending] = useActionState(updateEnquiryStatusAction, empty);

  return (
    <form action={action} className="mt-3 flex flex-wrap items-center gap-2 border-t border-beige/70 pt-3">
      <input type="hidden" name="enquiryId" value={enquiryId} />
      <select
        name="status"
        defaultValue={currentStatus}
        aria-label="Enquiry status"
        className="rounded-full border border-beige bg-ivory px-3 py-1 text-xs text-ink focus:border-royal focus:outline-none"
      >
        <option value="new">new</option>
        <option value="replied">replied</option>
        <option value="closed">closed</option>
      </select>
      <input
        name="vendorNotes"
        placeholder="Optional note..."
        className="flex-1 min-w-[140px] rounded-full border border-beige bg-ivory px-3 py-1 text-xs text-ink focus:border-royal focus:outline-none"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-royal px-3.5 py-1 text-[11px] font-medium text-ivory hover:bg-royal-dark disabled:opacity-50"
      >
        {pending ? "Saving..." : "Update"}
      </button>
      {state.error && <span className="w-full text-[11px] text-red-700">{state.error}</span>}
      {state.success && <span className="w-full text-[11px] text-royal">{state.success}</span>}
    </form>
  );
}

export function VisitStatusControl({
  visitId,
  currentStatus,
}: {
  visitId: string;
  currentStatus: string;
}) {
  const [state, action, pending] = useActionState(updateVisitStatusAction, empty);

  return (
    <form action={action} className="mt-3 flex flex-wrap items-center gap-2 border-t border-beige/70 pt-3">
      <input type="hidden" name="visitId" value={visitId} />
      <select
        name="status"
        defaultValue={currentStatus}
        aria-label="Visit status"
        className="rounded-full border border-beige bg-ivory px-3 py-1 text-xs text-ink focus:border-royal focus:outline-none"
      >
        <option value="requested">requested</option>
        <option value="confirmed">confirmed</option>
        <option value="completed">completed</option>
        <option value="cancelled">cancelled</option>
      </select>
      <input
        name="vendorNotes"
        placeholder="Optional note..."
        className="flex-1 min-w-[140px] rounded-full border border-beige bg-ivory px-3 py-1 text-xs text-ink focus:border-royal focus:outline-none"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-royal px-3.5 py-1 text-[11px] font-medium text-ivory hover:bg-royal-dark disabled:opacity-50"
      >
        {pending ? "Saving..." : "Update"}
      </button>
      {state.error && <span className="w-full text-[11px] text-red-700">{state.error}</span>}
      {state.success && <span className="w-full text-[11px] text-royal">{state.success}</span>}
    </form>
  );
}
