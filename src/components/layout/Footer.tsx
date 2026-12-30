import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import {
  BANGALORE_ZONES,
  PRIMARY_NAV_ITEMS,
} from "@/lib/constants/site-data";

export function Footer() {
  return (
    <footer className="border-t border-beige bg-royal text-ivory">
      <div className="editorial-container py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Logo invert />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-powder/85">
              Every Celebration, One Destination. A refined marketplace for
              discovering, shortlisting, and planning weddings and events across
              India.
            </p>
            <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-gold-light">
              Starting in Bengaluru
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg font-medium text-ivory">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-powder/80">
              {PRIMARY_NAV_ITEMS.filter((i) => i.label !== "Search").map(
                (item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-gold-light"
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-medium text-ivory">
              Bengaluru Areas
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-powder/80">
              {BANGALORE_ZONES.map((z) => (
                <li key={z.zone}>
                  <Link
                    href="/#locations"
                    className="transition-colors hover:text-gold-light"
                  >
                    {z.zone} — {z.areas[0]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-medium text-ivory">
              For Partners & Info
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-powder/80">
              <li>
                <Link
                  href="/list-your-business"
                  className="transition-colors hover:text-gold-light"
                >
                  List Your Business
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-gold-light"
                >
                  Sign In / Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-gold-light"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-gold-light"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-powder/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} MOMENT. All rights reserved.</p>
          <p>
            No fabricated listings, prices, or reviews.
          </p>
        </div>
      </div>
    </footer>
  );
}
