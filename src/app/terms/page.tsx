import Link from "next/link";

export default function TermsOfServicePage() {
  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-3xl space-y-6 rounded-editorial bg-white p-8 shadow-editorial sm:p-12">
        <div>
          <p className="eyebrow">Legal Draft · Not Final Legal Advice</p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-royal sm:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs text-ink-subtle">Draft version: v1-draft · Updated December 2026</p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">1. About MOMENT</h2>
            <p className="mt-2">
              MOMENT is a wedding and event discovery marketplace connecting customers with verified vendors. During this launch version, MOMENT supports browsing verified listings, submitting enquiries, and requesting visits. Online payments and binding booking checkouts are not active in this version.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">2. Accounts &amp; Roles</h2>
            <p className="mt-2">
              You are responsible for keeping your account credentials secure. All new accounts receive the customer role by default. Vendor access is granted only through onboarding or admin-approved ownership claims.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">3. Vendor Listings &amp; Accuracy</h2>
            <p className="mt-2">
              Vendors must represent real businesses they are authorised to manage and provide accurate details and pricing. Listings are published only after verification and permission to publish. Material edits to live listings may trigger re-approval.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">4. Enquiries &amp; Conduct</h2>
            <p className="mt-2">
              Enquiries and visit requests must be genuine and submitted with consent to share your contact details. Harassment, spam, fraudulent claims, or attempts to bypass access controls may result in account suspension.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-royal">5. Review Before Launch</h2>
            <p className="mt-2">
              This is a starter draft. Have legal counsel review governing law, liability limitations, dispute resolution, and business registration details prior to commercial operation.
            </p>
          </section>
        </div>

        <div className="border-t border-beige pt-5 text-xs text-ink-muted">
          Also review our{" "}
          <Link href="/privacy" className="font-medium text-royal underline">Privacy Policy</Link>.
        </div>
      </div>
    </section>
  );
}
