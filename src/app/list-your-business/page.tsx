import { Button } from "@/components/ui/Button";

export default function ListYourBusinessPlaceholderPage() {
  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-xl rounded-editorial bg-white p-8 text-center shadow-editorial sm:p-12">
        <p className="eyebrow">Coming in Phase 3</p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-royal">
          List Your Business
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          Vendor onboarding, team ownership access, and admin verification will
          launch in Phase 3. Every listing is reviewed before appearing
          publicly on MOMENT.
        </p>
        <div className="mt-8">
          <Button href="/" variant="primary">
            Return Home
          </Button>
        </div>
      </div>
    </section>
  );
}
