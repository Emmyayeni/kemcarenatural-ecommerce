"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export function EmailChangeForm({ currentEmail }: { currentEmail: string }) {
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!newEmail.trim() || !currentPassword) {
      setError("Please enter your new email address and current password.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/account/email-change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newEmail: newEmail.trim(),
          currentPassword,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error || "Unable to initiate email change.");
        return;
      }

      setSuccess(
        data?.message ||
          "Confirmation link sent to your new email address. Your current email remains active until confirmed."
      );
      setNewEmail("");
      setCurrentPassword("");
    } catch {
      setError("Network error while updating email. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className="rounded-lg border border-light-border bg-cream/60 px-3 py-2 text-xs text-charcoal/80">
        Current email:{" "}
        <span className="font-semibold text-charcoal">{currentEmail}</span>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase text-charcoal/70">
          New Email Address
        </label>
        <Input
          type="email"
          required
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="new-email@example.com"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase text-charcoal/70">
          Current Password
        </label>
        <PasswordInput
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Confirm with your password"
        />
      </div>

      <Button type="submit" size="sm" variant="outline" disabled={isLoading}>
        {isLoading ? "Sending confirmation..." : "Send Confirmation Link"}
      </Button>
    </form>
  );
}
