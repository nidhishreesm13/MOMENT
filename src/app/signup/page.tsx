import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { SignupForm } from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <AuthCard
      eyebrow="Begin Your Journey"
      title="Create Your Account"
      description="Plan weddings, save ideas, shortlist verified vendors, and enquire calmly."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-royal hover:text-gold-dark">
            Sign in
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
