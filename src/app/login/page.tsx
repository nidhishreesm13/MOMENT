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

  if (!configured) {
    console.warn("MOMENT auth warning: Supabase environment variables are not configured.");
  }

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
      {params.error === "auth_callback_failed" && (
        <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
          Authentication link could not be verified. Please try signing in again.
        </p>
      )}

      <LoginForm nextPath={params.next} />
    </AuthCard>
  );
}
