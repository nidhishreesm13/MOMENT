import { Button } from "@/components/ui/Button";

export default function LoginPlaceholderPage() {
  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-xl rounded-editorial bg-white p-8 text-center shadow-editorial sm:p-12">
        <p className="eyebrow">Coming in Phase 2</p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-royal">
          Login &amp; Sign Up
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          Secure Supabase authentication with customer, vendor, and admin roles
          and Row Level Security will be enabled in Phase 2 after approval.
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
