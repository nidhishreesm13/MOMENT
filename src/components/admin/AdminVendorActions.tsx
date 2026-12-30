"use client";

import { useActionState } from "react";
import {
  adminReviewVendorAction,
  type AdminActionResult,
} from "@/lib/actions/admin-phase3";

const empty: AdminActionResult = {};

export function AdminVendorActions({
  vendorId,
  verificationStatus,
  permissionToPublish,
  status,
}: {
  vendorId: string;
  verificationStatus: string;
  permissionToPublish: boolean;
  status: string;
}) {
  const [state, action, pending] = useActionState(adminReviewVendorAction, empty);

  return (
    <div className="mt-3 space-y-2 border-t border-beige/70 pt-3">
      <div className="flex flex-wrap gap-2">
        {verificationStatus !== "verified" && (
          <form action={action}>
            <input type="hidden" name="vendorId" value={vendorId} />
            <input type="hidden" name="action" value="verify" />
            <input type="hidden" name="permissionToPublish" value={String(permissionToPublish)} />
            <button
              type="submit"
              disabled={pending}
              className="rounded-full border border-royal/30 bg-white px-3 py-1 text-[11px] font-medium text-royal hover:bg-powder/40 disabled:opacity-50"
            >
              Mark Verified
            </button>
          </form>
        )}

        <form action={action}>
          <input type="hidden" name="vendorId" value={vendorId} />
          <input type="hidden" name="action" value="set_permission" />
          <input
            type="hidden"
            name="permissionToPublish"
            value={String(!permissionToPublish)}
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded-full border border-gold/60 bg-gold/10 px-3 py-1 text-[11px] font-medium text-royal hover:bg-gold/25 disabled:opacity-50"
          >
            {permissionToPublish ? "Revoke Permission" : "Record Publish Permission"}
          </button>
        </form>

        {status !== "approved" && (
          <form action={action}>
            <input type="hidden" name="vendorId" value={vendorId} />
            <input type="hidden" name="action" value="approve" />
            <button
              type="submit"
              disabled={pending || verificationStatus !== "verified" || !permissionToPublish}
              title={
                verificationStatus !== "verified" || !permissionToPublish
                  ? "Requires verified status and publish permission"
                  : "Approve listing"
              }
              className="rounded-full bg-royal px-3 py-1 text-[11px] font-medium text-ivory hover:bg-royal-dark disabled:opacity-40"
            >
              Approve
            </button>
          </form>
        )}

        {status !== "suspended" && (
          <form action={action}>
            <input type="hidden" name="vendorId" value={vendorId} />
            <input type="hidden" name="action" value="suspend" />
            <input type="hidden" name="reason" value="Suspended by admin review" />
            <button
              type="submit"
              disabled={pending}
              className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-medium text-red-800 hover:bg-red-100 disabled:opacity-50"
            >
              Suspend
            </button>
          </form>
        )}
      </div>

      {/* Reject with reason */}
      <form action={action} className="flex flex-col gap-2 sm:flex-row">
        <input type="hidden" name="vendorId" value={vendorId} />
        <input type="hidden" name="action" value="reject" />
        <input
          name="reason"
          required
          minLength={3}
          placeholder="Rejection reason..."
          className="flex-1 rounded-full border border-beige bg-ivory px-3 py-1 text-xs text-ink focus:border-royal focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-full border border-beige bg-white px-3 py-1 text-[11px] font-medium text-ink-muted hover:border-red-300 hover:text-red-700"
        >
          Reject
        </button>
      </form>

      {state.error && <p className="text-[11px] text-red-700">{state.error}</p>}
      {state.success && <p className="text-[11px] text-royal">{state.success}</p>}
    </div>
  );
}
