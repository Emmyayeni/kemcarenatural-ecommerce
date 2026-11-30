import Link from "next/link";
import Image from "next/image";
import { Leaf, ShieldCheck, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-light-border bg-deep-forest text-white/90">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Summary */}
          <div className="space-y-4 sm:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-lg font-bold tracking-tight text-white font-heading group"
            >
              <div className="relative h-10 w-10 overflow-hidden rounded-full border border-sage/40 bg-white shadow-xs p-0.5 transition-transform group-hover:scale-105">
                <Image
                  src="/images/logo-badge.jpg"
                  alt="Kemcare Natural Emblem"
                  width={40}
                  height={40}
                  className="h-full w-full object-cover rounded-full"
                />
              </div>
              <span className="font-extrabold tracking-tight">Kemcare Natural</span>
            </Link>
            <p className="max-w-sm text-xs sm:text-sm leading-relaxed text-white/70">
              Thoughtfully curated Nigerian natural wellness remedies, organic
              botanical powders, cold-pressed oils, and holistic restorative
              body butters.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-sage font-medium">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>100% Pure Botanical Purity Assurance</span>
            </div>
          </div>

          {/* Shop Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sage">
              Shop Collections
            </h3>
            <ul className="space-y-2 text-xs text-white/70">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=herbal-extracts"
                  className="hover:text-white transition-colors"
                >
                  Herbal Extracts & Powders
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=natural-teas"
                  className="hover:text-white transition-colors"
                >
                  Natural Wellness Teas
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=botanical-oils"
                  className="hover:text-white transition-colors"
                >
                  Pure Botanical Oils
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=body-balms"
                  className="hover:text-white transition-colors"
                >
                  Organic Body & Balms
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sage">
              Brand & Journal
            </h3>
            <ul className="space-y-2 text-xs text-white/70">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Our Story & Heritage
                </Link>
              </li>
              <li>
                <Link href="/journal" className="hover:text-white transition-colors">
                  The Kemcare Journal
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Customer Care
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sage">
              Care & Enquiries
            </h3>
            <ul className="space-y-2.5 text-xs text-white/70">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Lagos, Nigeria</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">wellness@kemcarenatural.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>+234 800 KEMCARE</span>
              </li>
              <li className="pt-2 text-[11px] text-white/50 leading-relaxed">
                Mon – Fri: 9:00 AM – 5:00 PM WAT<br />
                Doorstep dispatch across all 36 States.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="mt-12 border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>© 2026 Kemcare Natural. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/shipping-policy" className="hover:text-white transition-colors">
              Shipping & Delivery
            </Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
