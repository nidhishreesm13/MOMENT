import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      eyebrow="Account Recovery"
      title="Forgot Password"
      description="Enter the email linked to your account and we will send a secure reset link."
      footer={
        <Link href="/login" className="font-semibold text-royal hover:text-gold-dark">
          Back to Sign In
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
