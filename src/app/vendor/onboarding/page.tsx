import { requireUser } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { OnboardingWizard } from "@/components/vendor/OnboardingWizard";
import { Button } from "@/components/ui/Button";

export default async function VendorOnboardingPage() {
  await requireUser("/vendor/onboarding");
  const supabase = await createSupabaseServerClient();

  const [{ data: categories }, { data: locations }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("locations")
      .select("id, name, level")
      .eq("is_active", true)
      .in("level", ["locality", "city"])
      .order("name", { ascending: true }),
  ]);

  return (
    <section className="editorial-container section-padding">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Vendor Onboarding</p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-royal sm:text-5xl">
            Submit Your Business
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Drafts stay strictly private until verified by MOMENT admins with
            recorded permission to publish.
          </p>
        </div>
        <Button href="/vendor/claim" variant="outline" className="w-fit text-xs">
          Claim Imported Listing
        </Button>
      </div>

      <OnboardingWizard
        categories={categories ?? []}
        locations={locations ?? []}
      />
    </section>
  );
}
