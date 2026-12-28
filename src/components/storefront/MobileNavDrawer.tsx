"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Search, User, ShoppingBag, Phone, Mail } from "lucide-react";
import { useCart } from "@/lib/cart/CartContext";

interface MobileNavDrawerProps {
  user: {
    id: string;
    name?: string | null;
    role: "ADMIN" | "CUSTOMER";
  } | null;
}

export function MobileNavDrawer({ user }: MobileNavDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { totalItems } = useCart();

  const panel = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = panel.current;
    dialog?.showModal();
    const wide = window.matchMedia("(min-width: 768px)");
    const close = () => setIsOpen(false);
    wide.addEventListener("change", close);
    return () => {
      wide.removeEventListener("change", close);
      dialog?.close();
    };
  }, [isOpen]);

  const accountHref = user
    ? user.role === "ADMIN"
      ? "/admin"
      : "/profile"
    : "/login";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open mobile navigation menu"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-charcoal hover:bg-sage/50 md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Drawer Overlay (portaled to document.body to escape header backdrop-blur containing block) */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <dialog ref={panel} aria-label="Mobile navigation" onCancel={() => setIsOpen(false)} className="kem-menu" data-lenis-prevent>
            <div
              className="fixed inset-0 bg-charcoal/45 backdrop-blur-xs transition-opacity"
              onClick={() => setIsOpen(false)}
            />

            <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-ivory shadow-2xl transition-transform">
            {/* Drawer Header */}
            <div className="flex h-16 items-center justify-between border-b border-light-border px-6">
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 font-bold text-forest font-heading"
              >
                <div className="relative h-8 w-8 overflow-hidden rounded-full border border-forest/20 bg-white shadow-2xs">
                  <Image
                    src="/images/logo-badge.jpg"
                    alt="Kemcare Natural"
                    width={32}
                    height={32}
                    className="h-full w-full scale-[1.12] object-cover"
                  />
                </div>
                <span className="text-sm font-extrabold">Kemcare Natural</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation"
                className="rounded-lg p-2 text-charcoal/60 hover:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Mobile Search */}
              <form
                method="GET"
                action="/shop"
                onSubmit={() => setIsOpen(false)}
                className="relative"
              >
                <input
                  type="text"
                  name="search"
                  aria-label="Search products" placeholder="Search products"
                  className="w-full rounded-full border border-light-border bg-white pl-9 pr-4 py-2 text-base text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
                />
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
              </form>

              <nav className="space-y-1">
                {[
                  { label: "Home", href: "/" },
                  { label: "Shop All Products", href: "/shop" },
                  { label: "Herbal Teas & Infusions", href: "/shop?category=natural-teas" },
                  { label: "Herbal Extracts & Powders", href: "/shop?category=herbal-extracts" },
                  { label: "Pure Botanical Oils", href: "/shop?category=botanical-oils" },
                  { label: "Body Butters & Balms", href: "/shop?category=body-balms" },
                  { label: "Journal", href: "/journal" },
                  { label: "About", href: "/about" },
                  { label: "Contact", href: "/contact" },
                  { label: "FAQs", href: "/faq" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-charcoal hover:bg-sage/50 transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>

              <div className="border-t border-light-border pt-6 space-y-3">
                <Link
                  href={accountHref}
                  prefetch={false}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 rounded-xl border border-light-border bg-white p-3 text-xs font-semibold text-charcoal shadow-2xs"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage text-forest">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="leading-none">
                      {user
                        ? user.role === "ADMIN"
                          ? "Admin Dashboard"
                          : "Your Profile"
                        : "Sign in / Register"}
                    </p>
                    <p className="mt-1 text-[11px] font-normal text-muted-grey">
                      {user ? "Manage your profile" : "Access orders & wishlist"}
                    </p>
                  </div>
                </Link>

                <Link
                  href="/cart"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between rounded-xl bg-forest p-3 text-xs font-semibold text-white shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="h-4 w-4" />
                    <span>Shopping Cart</span>
                  </div>
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">
                    {totalItems}
                  </span>
                </Link>
              </div>
            </div>

            {/* Footer Support in Drawer */}
            <div className="border-t border-light-border p-6 bg-white/50 text-xs text-muted-grey space-y-2">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-forest" />
                <a href="tel:07061111071">07061111071</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-forest" />
                <a href="mailto:kemcareproduct@gmail.com">
                  kemcareproduct@gmail.com
                </a>
              </div>
            </div>
          </div>
        </dialog>,
          document.body
        )}
    </>
  );
}
