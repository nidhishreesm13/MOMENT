"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInAction, type AuthActionState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";

const initialState: AuthActionState = {};

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}

      <div>
        <label
          htmlFor="login-email"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          Email Address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-4 py-3 text-sm text-ink transition-colors focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="login-password"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
          >
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-royal hover:text-gold-dark"
          >
            Forgot password?
          </Link>
        </div>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          className="mt-1.5 w-full rounded-xl border border-beige bg-ivory/50 px-4 py-3 text-sm text-ink transition-colors focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-powder"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
        >
          {state.error}
        </p>
      )}

      <Button type="submit" variant="primary" disabled={isPending} className="w-full py-3">
        {isPending ? "Signing In..." : "Sign In"}
      </Button>
    </form>
  );
}
