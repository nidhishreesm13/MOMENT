import { Button } from "@/components/ui/Button";

export default function ListYourBusinessPage() {
  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-3xl rounded-editorial bg-white p-8 shadow-editorial sm:p-12">
        <div className="text-center">
          <p className="eyebrow">Partner With MOMENT</p>
          <h1 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
            List Your Business
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            Every listing on MOMENT is verified by our team before going live.
            Submit a new business draft or request to claim an existing imported
            venue listing.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <div className="hairline flex flex-col justify-between rounded-2xl bg-ivory/70 p-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                New Business
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-royal">
                Start Onboarding
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Save your draft profile, upload portfolio photos, grant publish
                permission, and submit for admin review.
              </p>
            </div>
            <div className="mt-6">
              <Button href="/vendor/onboarding" variant="primary" className="w-full">
                Create Listing Draft
              </Button>
            </div>
          </div>

          <div className="hairline flex flex-col justify-between rounded-2xl bg-ivory/70 p-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                Imported Listing
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-royal">
                Claim Ownership
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Already listed in our private unverified Bengaluru research
                directory? Submit a claim for admin verification.
              </p>
            </div>
            <div className="mt-6">
              <Button href="/vendor/claim" variant="outline" className="w-full">
                Request Listing Claim
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
