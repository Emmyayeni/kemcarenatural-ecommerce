"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, KeyRound, Loader2 } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/button";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenExpiredOrUsed, setTokenExpiredOrUsed] = useState(false);

  if (!token) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="text-sm text-charcoal/80">
          This password reset link is invalid or incomplete. Please request a new
          reset link.
        </p>
        <Link href="/forgot-password" className="block">
          <Button className="w-full">Request a new reset link</Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        reason?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        if (
          data?.reason === "EXPIRED" ||
          data?.reason === "ALREADY_USED" ||
          data?.reason === "INVALID"
        ) {
          setTokenExpiredOrUsed(true);
        }
        setError(data?.error || "Unable to reset your password.");
        return;
      }

      router.replace("/reset-password/success");
    } catch {
      setError("Network error while resetting password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (tokenExpiredOrUsed) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200">
          <AlertCircle className="h-6 w-6" />
        </div>
        <p className="text-sm text-charcoal/80">{error}</p>
        <Link href="/forgot-password" className="block">
          <Button className="w-full">Request a new reset link</Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-sm font-medium text-charcoal"
        >
          New password
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          showStrength
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 chars, 1 uppercase, 1 number"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirmPassword"
          className="block text-sm font-medium text-charcoal"
        >
          Confirm new password
        </label>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your new password"
        />
      </div>

      <Button type="submit" className="w-full gap-2" disabled={isLoading}>
        <KeyRound className="h-4 w-4" />
        {isLoading ? "Updating password..." : "Reset password"}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthCardShell
      title="Choose a new password"
      subtitle="Create a strong password for your Kemcare Natural account"
      footer={
        <Link href="/login" className="font-medium text-forest hover:underline">
          Back to sign in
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
        <ResetPasswordForm />
      </Suspense>
    </AuthCardShell>
  );
}
