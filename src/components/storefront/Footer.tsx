import Link from "next/link";
import Image from "next/image";
import { Leaf, Lock } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-light-border bg-white text-charcoal">
      <div className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 sm:py-16 lg:px-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-12">
          {/* Col 1: Brand Logo & Tagline */}
          <div className="space-y-3 col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-forest/20 shadow-2xs transition-transform group-hover:scale-105">
                <Image
                  src="/images/logo-badge.jpg"
                  alt="Kemcare Natural"
                  width={44}
                  height={44}
                  className="h-full w-full scale-[1.14] rounded-full object-cover"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-lg font-bold tracking-tight text-forest font-[var(--font-playfair)]">
                  Kemcare
                </span>
                <span className="text-base font-medium tracking-tight text-charcoal font-[var(--font-playfair)]">
                  Natural
                </span>
              </div>
            </Link>
            <p className="text-xs text-muted-grey pt-1">
              Nigerian botanicals for everyday rituals.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-xs font-bold text-charcoal">Quick Links</h3>
            <ul className="space-y-2 text-xs text-charcoal/70">
              <li>
                <Link href="/" className="hover:text-forest transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-forest transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/journal" className="hover:text-forest transition-colors">
                  Journal
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-forest transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-forest transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-xs font-bold text-charcoal">Customer Care</h3>
            <ul className="space-y-2 text-xs text-charcoal/70">
              <li>
                <Link href="/faq" className="hover:text-forest transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-policy"
                  className="hover:text-forest transition-colors"
                >
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-forest transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-forest transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-forest transition-colors">
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Follow Us */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-xs font-bold text-charcoal">Follow Us</h3>
            <div className="flex items-center gap-2.5 text-charcoal/75 pt-1">
              <a
                href="https://www.facebook.com/knl"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-light-border hover:border-forest hover:text-forest transition-colors"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.5l.5-3H13V9.5c0-.28.22-.5.5-.5z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/knl.spice"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-light-border hover:border-forest hover:text-forest transition-colors"
              >
                <svg className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 5: Secure Payments */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-xs font-bold text-charcoal">Secure Payments</h3>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded border border-light-border bg-cream/60 px-2 py-1 text-[10px] font-bold tracking-tight text-[#1A1F71]">
                VISA
              </span>
              <span className="rounded border border-light-border bg-cream/60 px-2 py-1 text-[10px] font-bold tracking-tight text-charcoal">
                Mastercard
              </span>
              <span className="rounded border border-light-border bg-cream/60 px-2 py-1 text-[10px] font-bold tracking-tight text-forest">
                Paystack
              </span>
              <span className="rounded border border-light-border bg-cream/60 px-2 py-1 text-[10px] font-bold tracking-tight text-emerald-700">
                OPay
              </span>
              <span className="inline-flex items-center text-muted-grey">
                <Lock className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 border-t border-light-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-muted-grey">
          <p>&copy; 2026 Kemcare Natural. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 font-medium text-charcoal/70">
            <span>Nature&apos;s Care, Your Wellness.</span>
            <Leaf className="h-3.5 w-3.5 text-forest" />
          </p>
        </div>
      </div>
    </footer>
  );
}
