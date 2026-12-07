"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePasswordAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { CheckCircle2, AlertCircle } from "lucide-react";

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(
    changePasswordAction,
    null
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state?.success]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4 pt-2">
      {state?.error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state?.success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{state.success}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase text-charcoal/70">
          Current Password
        </label>
        <PasswordInput
          name="currentPassword"
          placeholder="••••••••"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase text-charcoal/70">
          New Password
        </label>
        <PasswordInput
          name="newPassword"
          minLength={8}
          showStrength
          placeholder="At least 8 chars, 1 uppercase, 1 number"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase text-charcoal/70">
          Confirm New Password
        </label>
        <PasswordInput
          name="confirmPassword"
          minLength={8}
          placeholder="Confirm password"
          required
        />
      </div>

      <Button type="submit" size="sm" className="mt-2" disabled={isPending}>
        {isPending ? "Updating..." : "Update Password"}
      </Button>
    </form>
  );
}
