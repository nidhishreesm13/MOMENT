import { requireRole } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Button } from "@/components/ui/Button";
import {
  EnquiryStatusControl,
  VisitStatusControl,
} from "@/components/enquiries/StatusControls";

export default async function VendorDashboardPage() {
  const session = await requireRole("vendor", "/vendor");
  const supabase = await createSupabaseServerClient();

  const [{ data: enquiries }, { data: visits }] = await Promise.all([
    supabase
      .from("enquiries")
      .select(
        "id, contact_name, contact_email, contact_phone, event_type, event_date, guest_count, message, status, vendor_notes, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("booking_visits")
      .select(
        "id, contact_name, contact_email, contact_phone, visit_type, scheduled_at, notes, status, vendor_notes, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <section className="editorial-container section-padding space-y-10">
      <div className="hairline flex flex-col justify-between gap-4 rounded-editorial bg-white p-6 shadow-editorial sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="eyebrow">Vendor Portal · Protected</p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-royal">
            Business Workspace
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Signed in as {session.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button href="/vendor/onboarding" variant="secondary" className="px-4 py-2 text-xs">
            New Listing
          </Button>
          <Button href="/dashboard" variant="outline" className="px-4 py-2 text-xs">
            Customer View
          </Button>
          <SignOutButton />
        </div>
      </div>

      {/* Incoming Enquiries */}
      <div>
        <h2 className="font-serif text-3xl font-medium text-royal">
          Enquiries ({enquiries?.length ?? 0})
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {(enquiries ?? []).map((e) => (
            <div key={e.id} className="hairline rounded-2xl bg-white p-5 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-royal">
                    {e.contact_name}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {e.contact_email} · {e.contact_phone}
                  </p>
                </div>
                <span className="rounded-full bg-powder/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-royal">
                  {e.status}
                </span>
              </div>
              <p className="mt-3 text-xs text-ink-muted">
                {e.event_type ? `${e.event_type} · ` : ""}
                {e.event_date ? `${e.event_date} · ` : ""}
                {e.guest_count ? `${e.guest_count} guests` : ""}
              </p>
              <p className="mt-2 text-sm text-ink">{e.message}</p>
              {e.vendor_notes && (
                <p className="mt-2 text-xs text-ink-subtle">Note: {e.vendor_notes}</p>
              )}
              <EnquiryStatusControl enquiryId={e.id} currentStatus={e.status} />
            </div>
          ))}
          {(enquiries ?? []).length === 0 && (
            <p className="text-sm text-ink-muted">No enquiries yet.</p>
          )}
        </div>
      </div>

      {/* Incoming Visit Requests */}
      <div>
        <h2 className="font-serif text-3xl font-medium text-royal">
          Visit Requests ({visits?.length ?? 0})
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {(visits ?? []).map((v) => (
            <div key={v.id} className="hairline rounded-2xl bg-white p-5 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-royal">
                    {v.contact_name}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {v.contact_email} · {v.contact_phone}
                  </p>
                </div>
                <span className="rounded-full bg-powder/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-royal">
                  {v.status}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {v.visit_type.replace("_", " ")} ·{" "}
                {new Date(v.scheduled_at).toLocaleString()}
              </p>
              {v.notes && <p className="mt-2 text-sm text-ink">{v.notes}</p>}
              {v.vendor_notes && (
                <p className="mt-2 text-xs text-ink-subtle">Note: {v.vendor_notes}</p>
              )}
              <VisitStatusControl visitId={v.id} currentStatus={v.status} />
            </div>
          ))}
          {(visits ?? []).length === 0 && (
            <p className="text-sm text-ink-muted">No visit requests yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}
