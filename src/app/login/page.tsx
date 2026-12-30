import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; setup?: string; error?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <AuthCard
      eyebrow="Welcome Back"
      title="Sign In to MOMENT"
      description="Access your saved celebrations, enquiries, bookings, or business workspace."
      footer={
        <p>
          New to MOMENT?{" "}
          <Link href="/signup" className="font-semibold text-royal hover:text-gold-dark">
            Create an account
          </Link>
        </p>
      }
    >
      {(!configured || params.setup === "required") && (
        <div className="mb-5 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-royal">
          <strong>Setup notice:</strong> Connect your Supabase project in{" "}
          <code className="rounded bg-white/70 px-1 py-0.5">.env.local</code>{" "}
          and apply the Phase 2 SQL migration to enable live authentication.
        </div>
      )}

      {params.error === "auth_callback_failed" && (
        <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
          Authentication link could not be verified. Please try signing in again.
        </p>
      )}

      <LoginForm nextPath={params.next} />
    </AuthCard>
  );
}
