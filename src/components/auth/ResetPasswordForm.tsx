"use client";

import { useActionState } from "react";
import {
  resetPasswordAction,
  type AuthActionState,
} from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";

const initialState: AuthActionState = {};

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    resetPasswordAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="reset-password"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          New Password
        </label>
        <input
          id="reset-password"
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
          htmlFor="reset-confirm"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle"
        >
          Confirm New Password
        </label>
        <input
          id="reset-confirm"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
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
        {isPending ? "Updating Password..." : "Update Password"}
      </Button>
    </form>
  );
}
