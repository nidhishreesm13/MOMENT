import { requireRole } from "@/lib/auth/guards";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Button } from "@/components/ui/Button";

export default async function VendorDashboardPage() {
  const session = await requireRole("vendor", "/vendor");

  return (
    <section className="editorial-container section-padding">
      <div className="hairline rounded-editorial bg-white p-8 shadow-editorial sm:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Vendor Portal · Protected</p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-royal">
              Business Workspace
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
          Your account has a server-verified <strong>vendor</strong> role.
          Business onboarding, team management (via{" "}
          <code className="rounded bg-ivory px-1.5 py-0.5 text-xs">vendor_members</code>),
          and listing submission launch in Phase 3.
        </p>
      </div>
    </section>
  );
}
