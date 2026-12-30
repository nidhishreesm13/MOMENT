"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Search } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { PRIMARY_NAV_ITEMS } from "@/lib/constants/site-data";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-beige/80 bg-ivory/90 backdrop-blur-md">
      <div className="editorial-container flex h-20 items-center justify-between gap-4">
        <Logo />

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {PRIMARY_NAV_ITEMS.filter((item) => item.label !== "Search").map(
            (item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-[13px] font-medium tracking-wide text-ink-muted transition-colors hover:text-royal"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/#hero-search"
            aria-label="Search vendors and locations"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-beige text-royal transition-colors hover:border-royal/40 hover:bg-powder/40"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Button href="/login" variant="outline" className="px-5 py-2 text-[13px]">
            Login / Sign Up
          </Button>
          <Button href="/list-your-business" variant="primary" className="px-5 py-2 text-[13px]">
            List Your Business
          </Button>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/#hero-search"
            aria-label="Search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-beige text-royal"
          >
            <Search className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-beige bg-white text-royal"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-beige bg-ivory lg:hidden">
          <nav
            aria-label="Mobile navigation"
            className="editorial-container flex flex-col gap-1 py-5"
          >
            {PRIMARY_NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-medium text-ink transition-colors hover:bg-powder/40 hover:text-royal"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2.5 border-t border-beige pt-4">
              <Button href="/login" variant="outline" className="w-full">
                Login / Sign Up
              </Button>
              <Button href="/list-your-business" variant="primary" className="w-full">
                List Your Business
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
