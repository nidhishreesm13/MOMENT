import Link from "next/link";
import { VendorCard } from "@/components/vendors/VendorCard";
import { VendorFilters } from "@/components/vendors/VendorFilters";
import { Button } from "@/components/ui/Button";
import { searchPublicVendors } from "@/lib/queries/public-vendors";

type VendorsPageProps = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    locality?: string;
    budget?: string;
    capacity?: string;
    page?: string;
  }>;
};

function buildPageHref(
  params: Record<string, string | undefined>,
  targetPage: number
): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key !== "page" && value) sp.set(key, value);
  }
  if (targetPage > 1) sp.set("page", String(targetPage));
  const qs = sp.toString();
  return qs ? `/vendors?${qs}` : "/vendors";
}

export default async function VendorsPage({ searchParams }: VendorsPageProps) {
  const params = await searchParams;
  const { vendors, totalCount, page, totalPages, categories, locations, error } =
    await searchPublicVendors(params);

  return (
    <section className="editorial-container section-padding space-y-10">
      <div className="max-w-2xl">
        <p className="eyebrow">Verified Directory</p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-royal sm:text-5xl">
          Discover Wedding Vendors
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
          Browse admin-verified businesses with owner-granted permission to
          publish. Unverified research imports are never displayed here.
        </p>
      </div>

      <VendorFilters
        categories={categories}
        locations={locations}
        initial={{
          q: params.q ?? "",
          category: params.category ?? "",
          locality: params.locality ?? "",
          budget: params.budget ?? "",
          capacity: params.capacity ?? "",
        }}
      />

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {!error && vendors.length > 0 && (
        <>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <p>
              Showing <strong className="text-royal">{vendors.length}</strong> of{" "}
              <strong className="text-royal">{totalCount}</strong> verified{" "}
              {totalCount === 1 ? "listing" : "listings"}
            </p>
            <p>
              Page {page} of {totalPages}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-center gap-3 pt-4"
            >
              {page > 1 ? (
                <Link
                  href={buildPageHref(params, page - 1)}
                  className="rounded-full border border-beige bg-white px-5 py-2 text-xs font-medium text-royal hover:border-royal/40 hover:bg-powder/35"
                >
                  ← Previous
                </Link>
              ) : (
                <span className="rounded-full border border-beige/60 px-5 py-2 text-xs text-ink-subtle">
                  ← Previous
                </span>
              )}

              <span className="text-xs font-medium text-ink-muted">
                Page {page} / {totalPages}
              </span>

              {page < totalPages ? (
                <Link
                  href={buildPageHref(params, page + 1)}
                  className="rounded-full border border-beige bg-white px-5 py-2 text-xs font-medium text-royal hover:border-royal/40 hover:bg-powder/35"
                >
                  Next →
                </Link>
              ) : (
                <span className="rounded-full border border-beige/60 px-5 py-2 text-xs text-ink-subtle">
                  Next →
                </span>
              )}
            </nav>
          )}
        </>
      )}

      {!error && vendors.length === 0 && (
        <div className="hairline rounded-editorial bg-white px-6 py-16 text-center shadow-card">
          <p className="eyebrow">No Verified Matches</p>
          <h2 className="mt-3 font-serif text-3xl font-medium text-royal">
            No published vendors match these filters yet
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
            MOMENT only shows listings that have been verified by an admin and
            approved with owner permission to publish. Try clearing your filters
            or check back as founding vendors go live.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button href="/vendors" variant="outline">
              Clear Filters
            </Button>
            <Button href="/list-your-business" variant="primary">
              List Your Business
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
