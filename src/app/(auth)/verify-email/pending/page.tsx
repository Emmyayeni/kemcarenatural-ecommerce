"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MailCheck, AlertTriangle } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";

function PendingContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const sent = searchParams.get("sent");

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center space-y-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-forest">
          <MailCheck className="h-6 w-6" />
        </div>
        <p className="text-sm text-charcoal/80 leading-relaxed">
          We&apos;ve sent a verification link
          {email ? (
            <>
              {" "}
              to <span className="font-semibold text-charcoal">{email}</span>
            </>
          ) : (
            " to your email address"
          )}
          . Click the link in your inbox to activate your account.
        </p>
        <p className="text-xs text-muted-grey">
          The verification link expires in 24 hours. Be sure to check your spam or
          promotions folder if you don&apos;t see it right away.
        </p>
      </div>

      {sent === "0" && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Your account was created, but we couldn&apos;t confirm dispatch of the
            initial email. Use the form below to send a fresh verification link.
          </span>
        </div>
      )}

      <div className="rounded-xl border border-light-border bg-cream/60 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">
          Didn&apos;t receive the email?
        </p>
        <ResendVerificationForm initialEmail={email} compact />
      </div>
    </div>
  );
}

export default function VerifyEmailPendingPage() {
  return (
    <AuthCardShell
      title="Check your inbox"
      subtitle="Verify your email address to activate your account"
      footer={
        <>
          Already verified?{" "}
          <Link href="/login" className="font-medium text-forest hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="py-6 text-center text-sm text-muted-grey">Loading...</div>}>
        <PendingContent />
      </Suspense>
    </AuthCardShell>
  );
}
