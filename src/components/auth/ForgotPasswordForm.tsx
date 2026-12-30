"use client";

import { useActionState } from "react";
import {
  forgotPasswordAction,
  type AuthActionState,
} from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";

const initialState: AuthActionState = {};

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="forgot-email"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          Account Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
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

      {state.success && (
        <p
          role="status"
          className="rounded-xl border border-powder bg-powder/35 px-4 py-2.5 text-xs text-royal"
        >
          {state.success}
        </p>
      )}

      <Button type="submit" variant="primary" disabled={isPending} className="w-full py-3">
        {isPending ? "Sending Link..." : "Send Reset Link"}
      </Button>
    </form>
  );
}
