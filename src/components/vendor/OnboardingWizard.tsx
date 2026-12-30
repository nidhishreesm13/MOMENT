"use client";

import { useActionState, useState } from "react";
import {
  createVendorApplicationAction,
  submitVendorForApprovalAction,
  uploadVendorPhotoAction,
  type ActionResult,
} from "@/lib/actions/vendor-onboarding";
import { Button } from "@/components/ui/Button";

type CategoryOption = { id: string; name: string };
type LocationOption = { id: string; name: string; level: string };

const emptyState: ActionResult = {};

export function OnboardingWizard({
  categories,
  locations,
  initialVendorId,
}: {
  categories: CategoryOption[];
  locations: LocationOption[];
  initialVendorId?: string;
}) {
  const [activeVendorId, setActiveVendorId] = useState(initialVendorId ?? "");
  const [draftState, draftAction, draftPending] = useActionState(
    createVendorApplicationAction,
    emptyState
  );
  const [photoState, photoAction, photoPending] = useActionState(
    uploadVendorPhotoAction,
    emptyState
  );
  const [submitState, submitAction, submitPending] = useActionState(
    submitVendorForApprovalAction,
    emptyState
  );

  const vendorId = draftState.vendorId ?? activeVendorId;
  if (draftState.vendorId && draftState.vendorId !== activeVendorId) {
    setActiveVendorId(draftState.vendorId);
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-3.5 py-2.5 text-sm text-ink focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder";
  const labelClass =
    "block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle";

  return (
    <div className="space-y-8">
      {/* Step 1: Save Business Draft */}
      <div className="hairline rounded-editorial bg-white p-6 shadow-card sm:p-8">
        <p className="eyebrow">Step 01 · Save Draft</p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-royal">
          Business Details
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Saving creates your draft listing and grants owner membership + vendor
          role atomically. It stays hidden until verified and approved by an admin.
        </p>

        <form action={draftAction} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="businessName" className={labelClass}>
              Business Name *
            </label>
            <input
              id="businessName"
              name="businessName"
              required
              minLength={2}
              placeholder="Official business or venue name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="categoryId" className={labelClass}>
              Category *
            </label>
            <select id="categoryId" name="categoryId" required className={inputClass}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="locationId" className={labelClass}>
              City / Locality *
            </label>
            <select id="locationId" name="locationId" required className={inputClass}>
              <option value="">Select location</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.level})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="address" className={labelClass}>
              Full Address
            </label>
            <input id="address" name="address" placeholder="Street, landmark, PIN" className={inputClass} />
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Business Phone
            </label>
            <input id="phone" name="phone" placeholder="+91..." className={inputClass} />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Business Email
            </label>
            <input id="email" name="email" type="email" placeholder="hello@yourbusiness.com" className={inputClass} />
          </div>

          <div>
            <label htmlFor="guestCapacityMin" className={labelClass}>
              Min Guests (optional)
            </label>
            <input id="guestCapacityMin" name="guestCapacityMin" type="number" min={0} className={inputClass} />
          </div>

          <div>
            <label htmlFor="guestCapacityMax" className={labelClass}>
              Max Guests (optional)
            </label>
            <input id="guestCapacityMax" name="guestCapacityMax" type="number" min={0} className={inputClass} />
          </div>

          <div>
            <label htmlFor="vegPricePerPlate" className={labelClass}>
              Veg Price / Plate INR (optional)
            </label>
            <input id="vegPricePerPlate" name="vegPricePerPlate" type="number" min={0} step="0.01" className={inputClass} />
          </div>

          <div>
            <label htmlFor="startingPrice" className={labelClass}>
              Starting Package INR (optional)
            </label>
            <input id="startingPrice" name="startingPrice" type="number" min={0} step="0.01" className={inputClass} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className={labelClass}>
              Editorial Description
            </label>
            <textarea id="description" name="description" rows={3} className={inputClass} />
          </div>

          {draftState.error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 sm:col-span-2">
              {draftState.error}
            </p>
          )}
          {draftState.success && (
            <p role="status" className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal sm:col-span-2">
              {draftState.success} Draft ID: <code>{vendorId}</code>
            </p>
          )}

          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" disabled={draftPending}>
              {draftPending ? "Saving Draft..." : "Save Business Draft"}
            </Button>
          </div>
        </form>
      </div>

      {/* Step 2: Upload Photos */}
      <div className="hairline rounded-editorial bg-white p-6 shadow-card sm:p-8">
        <p className="eyebrow">Step 02 · Media Upload</p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-royal">
          Upload Portfolio Photos
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          JPEG, PNG, or WebP only. Maximum 5 MB per file. Storage policies
          restrict uploads to active owner/manager team members.
        </p>

        <form action={photoAction} className="mt-6 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="vendorId" value={vendorId} />
          <div>
            <label htmlFor="photo" className={labelClass}>
              Image File *
            </label>
            <input
              id="photo"
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={!vendorId}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="altText" className={labelClass}>
              Image Description (alt text)
            </label>
            <input
              id="altText"
              name="altText"
              disabled={!vendorId}
              placeholder="e.g. Main courtyard hall at daylight"
              className={inputClass}
            />
          </div>

          {!vendorId && (
            <p className="text-xs text-ink-subtle sm:col-span-2">
              Save your business draft in Step 01 first to unlock uploads.
            </p>
          )}
          {photoState.error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 sm:col-span-2">
              {photoState.error}
            </p>
          )}
          {photoState.success && (
            <p role="status" className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal sm:col-span-2">
              {photoState.success}
            </p>
          )}

          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" disabled={!vendorId || photoPending}>
              {photoPending ? "Uploading..." : "Upload Photo"}
            </Button>
          </div>
        </form>
      </div>

      {/* Step 3: Publish Permission & Submit */}
      <div className="hairline rounded-editorial bg-white p-6 shadow-card sm:p-8">
        <p className="eyebrow">Step 03 · Review Submission</p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-royal">
          Permission &amp; Submit for Approval
        </h2>
        <form action={submitAction} className="mt-5 space-y-4">
          <input type="hidden" name="vendorId" value={vendorId} />
          <label className="flex items-start gap-3 rounded-xl border border-beige bg-ivory/60 p-4 text-sm text-ink">
            <input
              type="checkbox"
              name="permissionToPublish"
              disabled={!vendorId}
              className="mt-1 h-4 w-4 rounded border-royal accent-royal"
            />
            <span>
              I confirm I am authorised to represent this business and grant
              MOMENT permission to publish verified listing details after admin
              review.
            </span>
          </label>

          {submitState.error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
              {submitState.error}
            </p>
          )}
          {submitState.success && (
            <p role="status" className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal">
              {submitState.success}
            </p>
          )}

          <Button type="submit" variant="primary" disabled={!vendorId || submitPending}>
            {submitPending ? "Submitting..." : "Submit for Admin Approval"}
          </Button>
        </form>
      </div>
    </div>
  );
}
