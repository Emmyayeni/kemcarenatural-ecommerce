import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { User, Search, Leaf } from "lucide-react";
import { getCurrentUser } from "@/lib/permissions";
import { CartNavButton } from "./CartNavButton";
import { MobileNavDrawer } from "./MobileNavDrawer";

async function AccountNavLink() {
  const user = await getCurrentUser();
  const accountHref = user
    ? user.role === "ADMIN"
      ? "/admin"
      : "/account"
    : "/login";

  return (
    <Link
      href={accountHref}
      aria-label={user ? "Account" : "Sign in"}
      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-sage/70 hover:text-forest transition-colors"
    >
      <User className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">
        {user
          ? user.role === "ADMIN"
            ? "Admin"
            : user.name?.split(" ")[0] || "Account"
          : "Sign In"}
      </span>
    </Link>
  );
}

async function MobileDrawerWrapper() {
  const user = await getCurrentUser();
  return <MobileNavDrawer user={user} />;
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-light-border bg-cream/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-forest font-heading group"
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-full border border-sage/70 bg-white shadow-2xs transition-transform group-hover:scale-105">
            <Image
              src="/images/logo-badge.jpg"
              alt="Kemcare Natural Emblem"
              width={36}
              height={36}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <span className="tracking-tight font-extrabold text-forest">Kemcare Natural</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-xs lg:text-sm font-medium text-charcoal/80">
          <Link href="/" className="hover:text-forest transition-colors">
            Home
          </Link>
          <Link href="/shop" className="hover:text-forest transition-colors">
            Shop
          </Link>
          <Link
            href="/shop#categories"
            className="hover:text-forest transition-colors"
          >
            Categories
          </Link>
          <Link href="/about" className="hover:text-forest transition-colors">
            Our Story
          </Link>
          <Link href="/journal" className="hover:text-forest transition-colors">
            Journal
          </Link>
          <Link href="/contact" className="hover:text-forest transition-colors">
            Contact
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/shop"
            aria-label="Search catalogue"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-charcoal/80 hover:bg-sage/70 hover:text-forest transition-colors"
          >
            <Search className="h-4 w-4" />
          </Link>

          <Suspense
            fallback={
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-charcoal"
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign In</span>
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
  );
}
