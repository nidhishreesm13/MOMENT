"use client";

import { useActionState } from "react";
import { signUpAction, type AuthActionState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";

const initialState: AuthActionState = {};

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="signup-name"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          Full Name
        </label>
        <input
          id="signup-name"
          name="fullName"
          type="text"
          required
          autoComplete="name"
          placeholder="Your full name"
          className="mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-4 py-3 text-sm text-ink transition-colors focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder"
        />
      </div>

      <div>
        <label
          htmlFor="signup-email"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          Email Address
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-4 py-3 text-sm text-ink transition-colors focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder"
        />
      </div>

      <div>
        <label
          htmlFor="signup-password"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          Password
        </label>
        <input
          id="signup-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className="mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-4 py-3 text-sm text-ink transition-colors focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder"
        />
      </div>

      <div>
        <label
          htmlFor="signup-confirm"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          Confirm Password
        </label>
        <input
          id="signup-confirm"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          className="mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-4 py-3 text-sm text-ink transition-colors focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder"
        />
      </div>

      <p className="rounded-xl bg-ivory px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-muted">
        All new accounts start with the <strong>customer</strong> role. Vendor
        access is granted only through verified onboarding or admin-approved
        listing claims.
      </p>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
        >
          {state.error}
        </p>
      )}

      {state.success && (
        <p
          role="status"
          className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal"
        >
          {state.success}
        </p>
      )}

      <Button type="submit" variant="primary" disabled={isPending} className="w-full py-3">
        {isPending ? "Creating Account..." : "Create Account"}
      </Button>
    </form>
  );
}
