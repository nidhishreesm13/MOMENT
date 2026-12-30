import { Button } from "@/components/ui/Button";

export default function VendorNotFoundPage() {
  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-xl rounded-editorial bg-white p-8 text-center shadow-editorial sm:p-12">
        <p className="eyebrow">Listing Unavailable</p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-royal">
          Vendor Not Found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          This listing does not exist or is not currently verified and approved
          for public viewing.
        </p>
        <div className="mt-8">
          <Button href="/vendors" variant="primary">
            Browse Verified Vendors
          </Button>
        </div>
      </div>
    </section>
  );
}
