import { requireRole } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Button } from "@/components/ui/Button";
import { AdminVendorActions } from "@/components/admin/AdminVendorActions";
import { AdminClaimActions } from "@/components/admin/AdminClaimActions";
import { AdminTaxonomyForms } from "@/components/admin/AdminTaxonomyForms";
import {
  EnquiryStatusControl,
  VisitStatusControl,
} from "@/components/enquiries/StatusControls";

export default async function AdminDashboardPage() {
  const session = await requireRole("admin", "/admin");
  const supabase = await createSupabaseServerClient();

  const [
    { data: vendors },
    { data: claims },
    { data: categories },
    { data: locations },
    { data: auditLogs },
    { data: enquiries },
    { data: visits },
  ] = await Promise.all([
    supabase
      .from("vendors")
      .select(
        "id, business_name, status, verification_status, permission_to_publish, raw_locality, locality_mapping_status, phone, source_name, source_url, last_checked, listed_rating_external, import_notes, admin_review_notes"
      )
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("vendor_claim_requests")
      .select(
        "id, vendor_id, business_email, business_phone, proof_notes, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
    supabase.from("categories").select("id, name, slug, is_active").order("sort_order"),
    supabase
      .from("locations")
      .select("id, name, slug, level")
      .order("level")
      .order("name")
      .limit(200),
    supabase
      .from("admin_audit_logs")
      .select("id, action, entity_type, reason, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("enquiries")
      .select(
        "id, contact_name, contact_email, contact_phone, event_type, event_date, message, status, vendor_notes, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("booking_visits")
      .select(
        "id, contact_name, contact_email, contact_phone, visit_type, scheduled_at, notes, status, vendor_notes, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return (
    <section className="editorial-container section-padding space-y-12">
      {/* Header */}
      <div className="hairline flex flex-col justify-between gap-4 rounded-editorial bg-white p-6 shadow-editorial sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="eyebrow">Admin Console · Protected</p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-royal">
            MOMENT Administration
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Signed in as {session.email}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button href="/dashboard" variant="outline" className="px-4 py-2 text-xs">
            Customer View
          </Button>
          <SignOutButton />
        </div>
      </div>

      {/* Vendor Review Queue & Admin-Only Imports */}
      <div>
        <h2 className="font-serif text-3xl font-medium text-royal">
          Vendor Review Queue &amp; Imported Listings ({vendors?.length ?? 0})
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Source URLs, phone numbers, import notes, and external ratings shown
          here are strictly admin-only and excluded from the public view.
        </p>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {(vendors ?? []).map((v) => (
            <div key={v.id} className="hairline rounded-2xl bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-serif text-2xl font-medium text-royal">
                  {v.business_name}
                </h3>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
                  <span className="rounded-full bg-powder/60 px-2.5 py-0.5 text-royal">
                    {v.status}
                  </span>
                  <span className="rounded-full border border-beige px-2.5 py-0.5 text-ink-muted">
                    {v.verification_status}
                  </span>
                  {v.locality_mapping_status === "unmapped" && (
                    <span className="rounded-full border border-gold/60 bg-gold/15 px-2.5 py-0.5 text-gold-dark">
                      unmapped locality
                    </span>
                  )}
                </div>
              </div>

              <dl className="mt-3 grid gap-x-4 gap-y-1 text-xs text-ink-muted sm:grid-cols-2">
                <div>
                  <dt className="inline font-semibold text-ink">Locality: </dt>
                  <dd className="inline">{v.raw_locality ?? "—"}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-ink">Permission: </dt>
                  <dd className="inline">{v.permission_to_publish ? "Granted" : "No"}</dd>
                </div>
                {v.phone && (
                  <div>
                    <dt className="inline font-semibold text-ink">Phone (admin): </dt>
                    <dd className="inline">{v.phone}</dd>
                  </div>
                )}
                {v.listed_rating_external != null && (
                  <div>
                    <dt className="inline font-semibold text-ink">Ext. rating: </dt>
                    <dd className="inline">{v.listed_rating_external}</dd>
                  </div>
                )}
                {v.source_name && (
                  <div className="sm:col-span-2">
                    <dt className="inline font-semibold text-ink">Source: </dt>
                    <dd className="inline">
                      {v.source_name} ({v.last_checked ?? "no date"})
                    </dd>
                  </div>
                )}
                {v.admin_review_notes && (
                  <div className="sm:col-span-2">
                    <dt className="inline font-semibold text-ink">Notes: </dt>
                    <dd className="inline">{v.admin_review_notes}</dd>
                  </div>
                )}
              </dl>

              <AdminVendorActions
                vendorId={v.id}
                verificationStatus={v.verification_status}
                permissionToPublish={v.permission_to_publish}
                status={v.status}
              />
            </div>
          ))}
          {(vendors ?? []).length === 0 && (
            <p className="text-sm text-ink-muted">No vendor records yet.</p>
          )}
        </div>
      </div>

      {/* Ownership Claim Requests */}
      <div>
        <h2 className="font-serif text-3xl font-medium text-royal">
          Ownership Claims ({claims?.length ?? 0})
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(claims ?? []).map((c) => (
            <div key={c.id} className="hairline rounded-2xl bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-royal">
                  {c.business_email}
                </span>
                <span className="rounded-full bg-powder/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-royal">
                  {c.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">Phone: {c.business_phone}</p>
              <p className="mt-2 text-xs text-ink">{c.proof_notes}</p>
              {c.status === "pending" && <AdminClaimActions claimId={c.id} />}
            </div>
          ))}
          {(claims ?? []).length === 0 && (
            <p className="text-sm text-ink-muted">No ownership claim requests yet.</p>
          )}
        </div>
      </div>

      {/* Categories & Locations Management */}
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-medium text-royal">
          Manage Categories ({categories?.length ?? 0}) &amp; Locations ({locations?.length ?? 0})
        </h2>
        <AdminTaxonomyForms
          parentLocations={(locations ?? []).filter((l) => l.level !== "locality")}
        />
      </div>

      {/* Enquiries & Visit Requests */}
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-medium text-royal">
          Enquiries ({enquiries?.length ?? 0}) &amp; Visit Requests ({visits?.length ?? 0})
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {(enquiries ?? []).map((e) => (
            <div key={e.id} className="hairline rounded-2xl bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-royal">{e.contact_name}</p>
                  <p className="text-xs text-ink-muted">
                    {e.contact_email} · {e.contact_phone}
                  </p>
                </div>
                <span className="rounded-full bg-powder/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-royal">
                  enquiry · {e.status}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink">{e.message}</p>
              <EnquiryStatusControl enquiryId={e.id} currentStatus={e.status} />
            </div>
          ))}
          {(visits ?? []).map((v) => (
            <div key={v.id} className="hairline rounded-2xl bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-royal">{v.contact_name}</p>
                  <p className="text-xs text-ink-muted">
                    {v.contact_email} · {v.contact_phone}
                  </p>
                </div>
                <span className="rounded-full border border-gold/60 bg-gold/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-royal">
                  visit · {v.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                {v.visit_type.replace("_", " ")} · {new Date(v.scheduled_at).toLocaleString()}
              </p>
              {v.notes && <p className="mt-2 text-xs text-ink">{v.notes}</p>}
              <VisitStatusControl visitId={v.id} currentStatus={v.status} />
            </div>
          ))}
          {(enquiries ?? []).length === 0 && (visits ?? []).length === 0 && (
            <p className="text-sm text-ink-muted">No enquiries or visit requests yet.</p>
          )}
        </div>
      </div>

      {/* Immutable Audit Log */}
      <div>
        <h2 className="font-serif text-3xl font-medium text-royal">
          Recent Admin Audit Logs (Append-Only)
        </h2>
        <div className="hairline mt-4 overflow-x-auto rounded-2xl bg-white">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-beige bg-ivory text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/70">
              {(auditLogs ?? []).map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-medium text-royal">{log.action}</td>
                  <td className="px-4 py-3 text-ink-muted">{log.entity_type}</td>
                  <td className="px-4 py-3 text-ink-muted">{log.reason ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-subtle">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {(auditLogs ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-ink-muted">
                    No audit log entries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
