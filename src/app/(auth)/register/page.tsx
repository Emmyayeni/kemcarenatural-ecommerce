"use client";

import { useActionState } from "react";
import Link from "next/link";
import Image from "next/image";
import { registerAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, null);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-black/10 bg-white p-8 shadow-xs sm:p-10">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="flex flex-col items-center justify-center mb-4 group"
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-sage/70 bg-white shadow-xs transition-transform group-hover:scale-105">
              <Image
                src="/images/logo-badge.jpg"
                alt="Kemcare Natural"
                width={64}
                height={64}
                className="h-full w-full object-cover"
                priority
              />
            </div>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal font-heading">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-charcoal/70">
            Track orders, save favourites, and enjoy faster checkout
          </p>
        </div>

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
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              placeholder="At least 8 chars, 1 uppercase, 1 number"
            />
          </div>

          <Button type="submit" className="w-full mt-2" disabled={isPending}>
            {isPending ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <div className="text-center text-sm text-charcoal/70">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-forest hover:underline"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
