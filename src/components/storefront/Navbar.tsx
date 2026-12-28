import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { User } from "lucide-react";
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
    <Link
      href={accountHref}
      prefetch={false}
      aria-label={user ? "Profile" : "Sign in"}
      title={user ? `Signed in as ${user.name || user.email}` : "Sign in"}
      className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal hover:bg-sage/60 hover:text-forest transition-colors"
    >
      <User className="h-[18px] w-[18px] stroke-[1.75]" />
    </Link>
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
      <header className="w-full border-b border-charcoal/5 bg-[#faf8ef] transition-all">
        <div className="mx-auto flex h-[76px] max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:px-[6vw]">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
          >
            <Image src="/images/logo-badge.jpg" alt="" width={48} height={48} className="rounded-full" />
            <div className="flex flex-col items-center text-forest">
              <span className="font-serif text-[25px] leading-none tracking-[-.05em] font-semibold">Kemcare</span>
              <span className="mt-1 text-[9px] leading-none font-semibold uppercase tracking-[.39em] pl-1">Natural</span>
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
