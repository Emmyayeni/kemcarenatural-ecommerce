"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, AlertCircle, Mail } from "lucide-react";

interface ResendVerificationFormProps {
  initialEmail?: string;
  compact?: boolean;
}

export function ResendVerificationForm({
  initialEmail = "",
  compact = false,
}: ResendVerificationFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error || "Could not resend verification email.");
        return;
      }

      setSuccess(
        data?.message ||
          "If an unverified account exists for that email, a new verification link has been sent."
      );
    } catch {
      setError("Network error while resending. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-3" : "space-y-4"}>
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="space-y-1.5">
        {!compact && (
          <label
            htmlFor="resend-email"
            className="block text-sm font-medium text-charcoal"
          >
            Email address
          </label>
        )}
        <Input
          id="resend-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <Button
        type="submit"
        variant={compact ? "outline" : "default"}
        size={compact ? "sm" : "default"}
        className="w-full gap-2"
        disabled={isLoading}
      >
        <Mail className="h-3.5 w-3.5" />
        {isLoading ? "Sending link..." : "Resend verification email"}
      </Button>
    </form>
  );
}
