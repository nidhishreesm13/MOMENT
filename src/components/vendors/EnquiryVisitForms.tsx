"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  submitEnquiryAction,
  submitVisitRequestAction,
  type EnquiryActionState,
} from "@/lib/actions/enquiries";
import { Button } from "@/components/ui/Button";

const empty: EnquiryActionState = {};

export function EnquiryVisitForms({
  vendorId,
  vendorSlug,
  defaultName,
  defaultEmail,
}: {
  vendorId: string;
  vendorSlug: string;
  defaultName?: string | null;
  defaultEmail?: string | null;
}) {
  const [tab, setTab] = useState<"enquiry" | "visit">("enquiry");
  const [enqState, enqAction, enqPending] = useActionState(submitEnquiryAction, empty);
  const [visitState, visitAction, visitPending] = useActionState(submitVisitRequestAction, empty);

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-3.5 py-2.5 text-sm text-ink focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder";
  const labelClass =
    "block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle";

  return (
    <section className="hairline rounded-editorial bg-white p-7 shadow-card sm:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-beige pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow">Direct &amp; Private</p>
          <h2 className="mt-1.5 font-serif text-3xl font-medium text-royal">
            Send an Enquiry or Request a Visit
          </h2>
        </div>
        <div className="inline-flex rounded-full border border-beige bg-ivory p-1">
          <button
            type="button"
            onClick={() => setTab("enquiry")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              tab === "enquiry" ? "bg-royal text-ivory" : "text-ink-muted hover:text-royal"
            }`}
          >
            Enquiry
          </button>
          <button
            type="button"
            onClick={() => setTab("visit")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              tab === "visit" ? "bg-royal text-ivory" : "text-ink-muted hover:text-royal"
            }`}
          >
            Visit Request
          </button>
        </div>
      </div>

      {tab === "enquiry" ? (
        <form action={enqAction} className="mt-6 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="vendorId" value={vendorId} />

          <div>
            <label htmlFor="enq-name" className={labelClass}>Your Name *</label>
            <input id="enq-name" name="contactName" required defaultValue={defaultName ?? ""} className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-email" className={labelClass}>Email *</label>
            <input id="enq-email" name="contactEmail" type="email" required defaultValue={defaultEmail ?? ""} className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-phone" className={labelClass}>Phone *</label>
            <input id="enq-phone" name="contactPhone" required placeholder="+91..." className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-type" className={labelClass}>Event Type</label>
            <input id="enq-type" name="eventType" placeholder="e.g. Wedding, Reception" className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-date" className={labelClass}>Preferred Event Date</label>
            <input id="enq-date" name="eventDate" type="date" className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-guests" className={labelClass}>Estimated Guests</label>
            <input id="enq-guests" name="guestCount" type="number" min={1} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="enq-message" className={labelClass}>Message *</label>
            <textarea id="enq-message" name="message" rows={3} required minLength={10} placeholder="Share your celebration dates, requirements, or questions." className={inputClass} />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-beige bg-ivory/60 p-4 text-xs leading-relaxed text-ink sm:col-span-2">
            <input type="checkbox" name="contactConsent" required className="mt-0.5 h-4 w-4 rounded accent-royal" />
            <span>
              I agree to share my name, email, and phone number with this vendor
              and MOMENT admins so they can respond to my enquiry. See our{" "}
              <Link href="/privacy" className="underline text-royal">Privacy Policy</Link>.
            </span>
          </label>

          {enqState.error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 sm:col-span-2">
              {enqState.error}
            </p>
          )}
          {enqState.success && (
            <p role="status" className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal sm:col-span-2">
              {enqState.success}
            </p>
          )}

          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" disabled={enqPending}>
              {enqPending ? "Sending..." : "Send Enquiry"}
            </Button>
          </div>
        </form>
      ) : (
        <form action={visitAction} className="mt-6 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="vendorId" value={vendorId} />

          <div>
            <label htmlFor="visit-name" className={labelClass}>Your Name *</label>
            <input id="visit-name" name="contactName" required defaultValue={defaultName ?? ""} className={inputClass} />
          </div>
          <div>
            <label htmlFor="visit-email" className={labelClass}>Email *</label>
            <input id="visit-email" name="contactEmail" type="email" required defaultValue={defaultEmail ?? ""} className={inputClass} />
          </div>
          <div>
            <label htmlFor="visit-phone" className={labelClass}>Phone *</label>
            <input id="visit-phone" name="contactPhone" required placeholder="+91..." className={inputClass} />
          </div>
          <div>
            <label htmlFor="visit-type" className={labelClass}>Visit Type *</label>
            <select id="visit-type" name="visitType" className={inputClass}>
              <option value="site_visit">Site Visit</option>
              <option value="consultation">Consultation</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="visit-at" className={labelClass}>Preferred Date &amp; Time *</label>
            <input id="visit-at" name="scheduledAt" type="datetime-local" required className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="visit-notes" className={labelClass}>Notes (optional)</label>
            <textarea id="visit-notes" name="notes" rows={2} placeholder="Any preferences for the visit." className={inputClass} />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-beige bg-ivory/60 p-4 text-xs leading-relaxed text-ink sm:col-span-2">
            <input type="checkbox" name="contactConsent" required className="mt-0.5 h-4 w-4 rounded accent-royal" />
            <span>
              I agree to share my name, email, and phone number with this vendor
              and MOMENT admins to coordinate this visit. See our{" "}
              <Link href="/privacy" className="underline text-royal">Privacy Policy</Link>.
            </span>
          </label>

          {visitState.error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 sm:col-span-2">
              {visitState.error}
            </p>
          )}
          {visitState.success && (
            <p role="status" className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal sm:col-span-2">
              {visitState.success}
            </p>
          )}

          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" disabled={visitPending}>
              {visitPending ? "Requesting..." : "Request Visit"}
            </Button>
          </div>
        </form>
      )}
      <p className="sr-only">Vendor path: {vendorSlug}</p>
    </section>
  );
}
