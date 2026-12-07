"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { loginAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";

function LoginFormInner() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "";

  return (
    <div className="space-y-5">
      <form action={formAction} className="space-y-5">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        {state?.error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {state.error}
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-charcoal"
          >
            Email address
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state?.email ?? ""}
            required
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-charcoal"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-forest hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
          />
        </div>

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      {state?.needsVerification && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
          <p className="text-xs font-semibold text-amber-950">
            Need a new verification email?
          </p>
          <ResendVerificationForm initialEmail={state.email ?? ""} compact />
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthCardShell
      title="Welcome back"
      subtitle="Sign in to your Kemcare Natural account"
      footer={
        <>
          New to Kemcare Natural?{" "}
          <Link
            href="/register"
            className="font-medium text-forest hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="py-6 text-center text-sm text-muted-grey">Loading...</div>}>
        <LoginFormInner />
      </Suspense>
    </AuthCardShell>
  );
}
