"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { PasswordInput } from "@/components/auth/PasswordInput";

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, null);

  return (
    <AuthCardShell
      title="Create your account"
      subtitle="Track orders, save favourites, and enjoy faster checkout"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-forest hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form action={formAction} className="space-y-4">
        {state?.error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {state.error}
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="name"
            className="block text-sm font-medium text-charcoal"
          >
            Full name
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Amaka Adeleke"
          />
        </div>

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
            required
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-charcoal"
          >
            Phone number (optional)
          </label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+234 800 000 0000"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-charcoal"
          >
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            required
            showStrength
            placeholder="At least 8 chars, 1 uppercase, 1 number"
          />
        </div>

        <Button type="submit" className="w-full mt-2" disabled={isPending}>
          {isPending ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </AuthCardShell>
  );
}
