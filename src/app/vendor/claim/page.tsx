import { requireUser } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ClaimForm } from "@/components/vendor/ClaimForm";
import { Button } from "@/components/ui/Button";

export default async function VendorClaimPage() {
  await requireUser("/vendor/claim");
  const supabase = await createSupabaseServerClient();

  // Safe RPC returns ONLY id, business_name, raw_locality, category_id
  // (never source URLs, phones, notes, or external ratings)
  const { data: claimable } = await supabase.rpc("search_claimable_listings", {
    _query: "",
  });

  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-2xl rounded-editorial bg-white p-8 shadow-editorial sm:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Ownership Verification</p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-royal">
              Claim an Imported Listing
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Only an admin can approve ownership claims after verifying proof.
            </p>
          </div>
          <Button href="/vendor/onboarding" variant="outline" className="w-fit text-xs">
            New Listing
          </Button>
        </div>

        <div className="mt-6">
          {(claimable ?? []).length > 0 ? (
            <ClaimForm listings={claimable ?? []} />
          ) : (
            <p className="rounded-xl bg-ivory px-4 py-5 text-center text-sm text-ink-muted">
              No unclaimed imported listings are currently available to claim.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
