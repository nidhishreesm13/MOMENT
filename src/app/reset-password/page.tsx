import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthCard
      eyebrow="Secure Update"
      title="Reset Your Password"
      description="Choose a strong new password of at least 8 characters."
      footer={
        <Link href="/login" className="font-semibold text-royal hover:text-gold-dark">
          Back to Sign In
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
