"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";

const REASON_MESSAGES: Record<string, { title: string; description: string }> = {
  EXPIRED: {
    title: "Verification link expired",
    description:
      "For your security, verification links expire after 24 hours. Request a fresh link below to activate your account.",
  },
  ALREADY_USED: {
    title: "Link already used",
    description:
      "This verification link has already been used. If your account is verified, you can sign in directly.",
  },
  INVALID: {
    title: "Invalid verification link",
    description:
      "This verification link is invalid or incomplete. Request a new verification email below.",
  },
};

function ErrorContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason") || "INVALID";
  const copy = REASON_MESSAGES[reason] || REASON_MESSAGES.INVALID;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center space-y-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-charcoal">{copy.title}</h2>
        <p className="text-sm text-charcoal/75 leading-relaxed">
          {copy.description}
        </p>
      </div>

      <div className="rounded-xl border border-light-border bg-cream/60 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">
          Request a new verification link
        </p>
        <ResendVerificationForm compact />
      </div>
    </div>
  );
}

export default function VerifyEmailErrorPage() {
  return (
    <AuthCardShell
      title="Verification failed"
      subtitle="We couldn't verify your email with this link"
      footer={
        <>
          Ready to sign in?{" "}
          <Link href="/login" className="font-medium text-forest hover:underline">
            Go to sign in
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="py-6 text-center text-sm text-muted-grey">Loading...</div>}>
        <ErrorContent />
      </Suspense>
    </AuthCardShell>
  );
}
