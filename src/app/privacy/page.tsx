import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-3xl space-y-6 rounded-editorial bg-white p-8 shadow-editorial sm:p-12">
        <div>
          <p className="eyebrow">Legal Draft · Not Final Legal Advice</p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-royal sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-ink-subtle">Draft version: v1-draft · Updated December 2026</p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">1. Information We Collect</h2>
            <p className="mt-2">
              When you create an account on MOMENT, we collect your name, email address, and optional profile details. When you submit an enquiry or visit request, we collect the contact details and event notes you voluntarily provide with your explicit consent.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">2. How We Share Information</h2>
            <p className="mt-2">
              Enquiry and visit contact details are shared only with the specific verified vendor you contacted and authorised MOMENT administrators for support and moderation. We never sell personal contact information or expose private enquiries publicly.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">3. Security &amp; Access Controls</h2>
            <p className="mt-2">
              Data is stored in Supabase PostgreSQL with Row Level Security enabled so users can access only their own records, vendors can access only their own team&apos;s enquiries and listings, and administrative actions are recorded in append-only audit logs.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">4. Vendor Research Data</h2>
            <p className="mt-2">
              Unverified research data is kept private for internal review only and is never published without verification and explicit permission to publish.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">5. Contact &amp; Deletion Requests</h2>
            <p className="mt-2">
              Before public commercial launch, this draft should be reviewed by legal counsel and updated with your official business contact email, registered address, and data retention timelines.
            </p>
          </section>
        </div>

        <div className="border-t border-beige pt-5 text-xs text-ink-muted">
          Also review our{" "}
          <Link href="/terms" className="font-medium text-royal underline">Terms of Service</Link>.
        </div>
      </div>
    </section>
  );
}
