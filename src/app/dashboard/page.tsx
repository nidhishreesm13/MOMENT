import { requireUser } from "@/lib/auth/guards";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Button } from "@/components/ui/Button";

export default async function CustomerDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; required?: string; notice?: string }>;
}) {
  const session = await requireUser("/dashboard");
  const params = await searchParams;

  return (
    <section className="editorial-container section-padding">
      <div className="hairline rounded-editorial bg-white p-8 shadow-editorial sm:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Customer Workspace</p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-royal">
              Welcome{session.profile?.full_name ? `, ${session.profile.full_name}` : ""}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">{session.email}</p>
          </div>
          <SignOutButton />
        </div>

        {params.error === "unauthorized" && (
          <p className="mt-6 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-xs text-royal">
            Access restricted: your account does not currently have the{" "}
            <strong>{params.required ?? "required"}</strong> role.
          </p>
        )}

        {params.notice === "password_updated" && (
          <p className="mt-6 rounded-xl border border-powder bg-powder/35 px-4 py-3 text-xs text-royal">
            Your password has been updated successfully.
          </p>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-beige bg-ivory/70 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              Verified Roles
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {session.roles.length > 0 ? (
                session.roles.map((role) => (
                  <span
                    key={role}
                    className="rounded-full border border-royal/20 bg-white px-3 py-1 text-xs font-medium capitalize text-royal"
                  >
                    {role}
                  </span>
                ))
              ) : (
                <span className="text-xs text-ink-muted">No roles assigned</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory/70 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              Next Steps
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Saved vendors, enquiries, visits, bookings, reviews, and planning
              tools unlock across Phases 4–7.
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-beige bg-ivory/70 p-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                Workspaces
              </p>
              <p className="mt-2 text-xs text-ink-muted">
                Protected routes enforce server-side role checks.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {session.roles.includes("vendor") && (
                <Button href="/vendor" variant="secondary" className="px-4 py-1.5 text-xs">
                  Vendor Portal
                </Button>
              )}
              {session.roles.includes("admin") && (
                <Button href="/admin" variant="secondary" className="px-4 py-1.5 text-xs">
                  Admin Console
                </Button>
              )}
              <Button href="/" variant="outline" className="px-4 py-1.5 text-xs">
                Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
