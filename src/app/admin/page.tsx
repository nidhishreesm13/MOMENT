import { requireRole } from "@/lib/auth/guards";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Button } from "@/components/ui/Button";

export default async function AdminDashboardPage() {
  const session = await requireRole("admin", "/admin");

  return (
    <section className="editorial-container section-padding">
      <div className="hairline rounded-editorial bg-white p-8 shadow-editorial sm:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-center">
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

        <p className="mt-6 text-sm leading-relaxed text-ink-muted">
          Your account has a server-verified <strong>admin</strong> role.
          Categories, locations, unverified import review, vendor approvals,
          claim approvals, and audit log viewing launch in Phases 3 and 8.
        </p>
      </div>
    </section>
  );
}
