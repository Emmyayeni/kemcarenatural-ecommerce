import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { User, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/permissions";
import { connection } from "next/server";
import { CartNavButton } from "./CartNavButton";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { NavbarLinks, NavbarSearchButton } from "./NavbarClient";

async function AccountNavLink() {
  await connection();
  const user = await getCurrentUser();
  const accountHref = user
    ? user.role === "ADMIN"
      ? "/admin"
      : "/profile"
    : "/login";

  return (
    <>
      <Link
        href={accountHref}
        prefetch={false}
        aria-label={user ? "Profile" : "Sign in"}
        title={user ? `Signed in as ${user.name || user.email}` : "Sign in"}
        className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal hover:bg-sage/60 hover:text-forest transition-colors"
      >
        <User className="h-[18px] w-[18px] stroke-[1.75]" />
      </Link>
      {!user && (
        <Link
          href="/shop"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-deep-forest ml-1"
        >
          <span>Shop Now</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </>
  );
}

async function MobileDrawerWrapper() {
  await connection();
  const user = await getCurrentUser();
  return <MobileNavDrawer user={user} />;
}

export function Navbar() {
  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Main Header */}
      <header className="w-full border-b border-charcoal/5 bg-[#F7F6F0]/80 backdrop-blur-md transition-all">
        <div className="mx-auto flex h-[72px] max-w-[1380px] items-center justify-between px-4 sm:px-6 lg:px-10">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
          >
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-forest/20 shadow-2xs transition-transform group-hover:scale-105">
              <Image
                src="/images/logo-badge-christmas.jpg"
                alt="Kemcare Natural"
                width={40}
                height={40}
                className="h-full w-full scale-[1.14] rounded-full object-cover"
                priority
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[15px] sm:text-base font-bold tracking-tight text-forest font-[var(--font-playfair)]">
                Kemcare
              </span>
              <span className="text-[13px] sm:text-sm font-medium tracking-tight text-charcoal font-[var(--font-playfair)]">
                Natural
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <NavbarLinks />

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <NavbarSearchButton />

            <Suspense
              fallback={
                <Link
                  href="/login"
                  aria-label="Sign in"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal"
                >
                  <User className="h-[18px] w-[18px] stroke-[1.75]" />
                </Link>
              }
            >
              <AccountNavLink />
            </Suspense>

            <CartNavButton />

            <Suspense fallback={<div className="h-10 w-10 md:hidden" />}>
              <MobileDrawerWrapper />
            </Suspense>
          </div>
        </div>
      </header>
    </div>
  );
}
