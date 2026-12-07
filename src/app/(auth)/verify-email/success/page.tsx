import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { Button } from "@/components/ui/button";

export default function VerifyEmailSuccessPage() {
  return (
    <AuthCardShell
      title="Email verified"
      subtitle="Your Kemcare Natural account is now active"
      footer={
        <Link href="/shop" className="font-medium text-forest hover:underline">
          Continue browsing the apothecary
        </Link>
      }
    >
      <div className="flex flex-col items-center space-y-5 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <p className="text-sm text-charcoal/80 leading-relaxed">
          Thank you for confirming your email address. We&apos;ve also sent a
          welcome email to your inbox. You can now sign in to your account.
        </p>

        <Link href="/login" className="w-full">
          <Button className="w-full gap-2">
            <span>Sign in to your account</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </AuthCardShell>
  );
}
