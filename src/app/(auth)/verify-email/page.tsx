"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";

function VerifyEmailRunner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [statusText, setStatusText] = useState("Verifying your email address...");

  useEffect(() => {
    if (!token) {
      router.replace("/verify-email/error?reason=INVALID");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          reason?: string;
        } | null;

        if (cancelled) return;

        if (res.ok && data?.ok) {
          router.replace("/verify-email/success");
          return;
        }

        const reason = data?.reason || "INVALID";
        router.replace(`/verify-email/error?reason=${encodeURIComponent(reason)}`);
      } catch {
        if (!cancelled) {
          setStatusText("We could not reach the server. Please try again.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  return (
    <div className="flex flex-col items-center justify-center space-y-4 py-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-forest">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <p className="text-sm font-medium text-charcoal">{statusText}</p>
      <p className="text-xs text-muted-grey">
        Please wait a moment while we confirm your link.
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthCardShell
      title="Email Verification"
      subtitle="Activating your Kemcare Natural account"
      footer={
        <Link href="/login" className="font-medium text-forest hover:underline">
          Back to sign in
        </Link>
      }
    >
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-forest" />
          </div>
        }
      >
        <VerifyEmailRunner />
      </Suspense>
    </AuthCardShell>
  );
}
