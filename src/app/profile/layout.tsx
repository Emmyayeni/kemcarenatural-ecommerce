import "../(store)/storefront.css";
import { requireAuth } from "@/lib/permissions";
import { logoutAction } from "@/app/(auth)/actions";
import Link from "next/link";
import {
  Package,
  MapPin,
  Heart,
  Shield,
  LogOut,
  LayoutDashboard,
  ShoppingCart,
} from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";

export const instant = false;

const customerNav = [
  { label: "Overview", href: "/profile", icon: LayoutDashboard },
  { label: "Orders & Tracking", href: "/profile/orders", icon: Package },
  { label: "Shopping Cart", href: "/cart", icon: ShoppingCart },
  { label: "Saved Addresses", href: "/profile/addresses", icon: MapPin },
  { label: "Wishlist", href: "/profile/wishlist", icon: Heart },
  { label: "Settings", href: "/profile/settings", icon: Shield },
];

export default async function CustomerProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth("/profile");

  return (
    <div className="kem-profile kem-store flex min-h-screen flex-col bg-cream">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-[1380px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        {/* Customer Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                My account
              </span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-charcoal font-heading">
              Welcome back, {user.name?.split(" ")[0] || "Customer"}
            </h1>
            <p className="mt-0.5 text-xs text-muted-grey">{user.email}</p>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-border bg-white px-4 py-2 text-xs font-semibold text-charcoal hover:bg-red-50 hover:text-red-700 transition-colors shadow-2xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </form>
        </div>

        {/* Horizontal Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2 pb-4 mb-4">
          {customerNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-2 rounded-full border border-light-border bg-white px-4 py-2 text-xs font-semibold text-charcoal hover:border-forest/40 hover:text-forest transition-colors shrink-0 shadow-2xs"
              >
                <Icon className="h-3.5 w-3.5 text-forest" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div>{children}</div>
      </main>
      <Footer />
    </div>
  );
}
