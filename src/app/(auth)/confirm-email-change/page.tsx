"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { Button } from "@/components/ui/button";

function ConfirmEmailChangeRunner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "success"; newEmail: string }
    | { status: "error"; message: string }
  >({ status: "loading" });

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/account/confirm-email-change", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          newEmail?: string;
          error?: string;
        } | null;

        if (cancelled) return;

        if (res.ok && data?.ok && data.newEmail) {
          setState({ status: "success", newEmail: data.newEmail });
        } else {
          setState({
            status: "error",
            message:
              data?.error || "We could not confirm your new email address.",
          });
        }
      } catch {
        if (!cancelled) {
          setState({
            status: "error",
            message: "Network error while confirming email change.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!token) {
    return (
      <div className="flex flex-col items-center space-y-5 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="text-sm text-charcoal/80">
          This email confirmation link is invalid or incomplete.
        </p>
        <Link href="/profile/settings" className="w-full">
          <Button variant="outline" className="w-full">
            Back to account settings
          </Button>
        </Link>
      </div>
    );
  }

  if (state.status === "loading") {
    return (
      <div className="flex flex-col items-center space-y-4 py-6 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-forest" />
        <p className="text-sm font-medium text-charcoal">
          Confirming your new email address...
        </p>
      </div>
    );
  }

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center space-y-5 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="text-sm text-charcoal/80 leading-relaxed">
          Your account email has been updated to{" "}
          <span className="font-semibold text-charcoal">{state.newEmail}</span>.
          Please sign in again using your new email address.
        </p>
        <Link href="/login" className="w-full">
          <Button className="w-full">Sign in with new email</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-5 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200">
        <AlertCircle className="h-6 w-6" />
      </div>
      <p className="text-sm text-charcoal/80">{state.message}</p>
      <Link href="/profile/settings" className="w-full">
        <Button variant="outline" className="w-full">
          Back to account settings
        </Button>
      </Link>
    </div>
  );
}

export default function ConfirmEmailChangePage() {
  return (
    <AuthCardShell
      title="Email Change Confirmation"
      subtitle="Updating your Kemcare Natural account email"
      footer={
        <Link href="/login" className="font-medium text-forest hover:underline">
          Go to sign in
        </Link>
      }
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-forest" />
          </div>
        }
      >
        <ConfirmEmailChangeRunner />
      </Suspense>
    </AuthCardShell>
  );
}
