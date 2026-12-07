import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { Button } from "@/components/ui/button";

export default function ResetPasswordSuccessPage() {
  return (
    <AuthCardShell
      title="Password updated"
      subtitle="Your password has been reset successfully"
      footer={
        <Link href="/" className="font-medium text-forest hover:underline">
          Return to storefront
        </Link>
      }
    >
      <div className="flex flex-col items-center space-y-5 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="text-sm text-charcoal/80 leading-relaxed">
          Your password has been changed and any previous sessions have been
          signed out. We&apos;ve sent a confirmation notice to your email.
        </p>
        <Link href="/login" className="w-full">
          <Button className="w-full gap-2">
            <span>Sign in with new password</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </AuthCardShell>
  );
}
