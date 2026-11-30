import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/permissions";
import { logoutAction } from "@/app/(auth)/actions";
import {
  LayoutDashboard,
  BarChart3,
  Package,
  Tags,
  Boxes,
  ShoppingCart,
  Users,
  CreditCard,
  FileText,
  Megaphone,
  FileSpreadsheet,
  Settings,
  Leaf,
  LogOut,
  ExternalLink,
  Search,
  Bell,
  Truck,
  ShieldCheck,
} from "lucide-react";

export const instant = false;

const adminNavGroups = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Store Management",
    items: [
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Categories", href: "/admin/categories", icon: Tags },
      { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    ],
  },
  {
    title: "Sales & Finance",
    items: [
      { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
      { label: "Payments & Refunds", href: "/admin/payments", icon: CreditCard },
      { label: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
  {
    title: "Content & Editorial",
    items: [
      { label: "Kemcare Journal", href: "/admin/blog", icon: FileText },
    ],
  },
  {
    title: "Marketing & Growth",
    items: [
      { label: "Promotions & Coupons", href: "/admin/marketing", icon: Megaphone },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Delivery Management", href: "/admin/delivery", icon: Truck },
      { label: "Reports & Exports", href: "/admin/reports", icon: FileSpreadsheet },
    ],
  },
  {
    title: "Configuration",
    items: [
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-[#f7f8f5]">
      {/* Sidebar (Desktop) */}
      <aside className="hidden w-64 flex-col border-r border-light-border bg-white lg:flex shrink-0">
        <div className="flex h-16 items-center gap-3 border-b border-light-border px-6">
          <div className="relative h-9 w-9 overflow-hidden rounded-full border border-sage/70 bg-white shadow-2xs shrink-0">
            <Image
              src="/images/logo-badge.jpg"
              alt="Kemcare Natural"
              width={36}
              height={36}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <div>
            <p className="text-sm font-bold text-charcoal font-heading leading-none">
              Kemcare Admin
            </p>
            <p className="mt-1 text-[11px] text-muted-grey">
              Operations Control
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          {adminNavGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted-grey">
                {group.title}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-charcoal/80 hover:bg-sage hover:text-forest transition-colors"
                  >
                    <Icon className="h-4 w-4 text-forest/70 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-light-border p-4 space-y-2 bg-cream/40">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-charcoal/80 hover:bg-white transition-colors"
          >
            <span>Public Storefront</span>
            <ExternalLink className="h-3.5 w-3.5 text-forest" />
          </Link>
          <div className="flex items-center justify-between px-3 pt-1">
            <div className="truncate">
              <p className="text-xs font-bold text-charcoal truncate">
                {admin.name || "Administrator"}
              </p>
              <p className="text-[10px] text-muted-grey truncate">
                {admin.email}
              </p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                title="Sign out of Admin"
                className="rounded-lg p-1.5 text-charcoal/60 hover:bg-red-50 hover:text-red-700 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-light-border bg-white/90 backdrop-blur-md px-6 sm:px-8">
          <div className="flex items-center gap-4">
            <div className="lg:hidden flex items-center gap-2 font-bold text-forest font-heading">
              <div className="relative h-7 w-7 overflow-hidden rounded-full border border-sage/70 bg-white">
                <Image
                  src="/images/logo-badge.jpg"
                  alt="Kemcare"
                  width={28}
                  height={28}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="text-sm">Kemcare Admin</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 rounded-full border border-light-border bg-cream/50 px-3.5 py-1.5 text-xs text-charcoal">
              <Search className="h-3.5 w-3.5 text-muted-grey" />
              <input
                type="text"
                placeholder="Search orders, SKU, customers..."
                className="bg-transparent focus:outline-none text-xs w-48 lg:w-64"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-deep-forest bg-sage px-3 py-1.5 rounded-full">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Full Control Mode</span>
            </div>

            <Link
              href="/"
              className="lg:hidden text-xs font-semibold text-forest"
            >
              Storefront
            </Link>
          </div>
        </header>

        {/* Dashboard Page View */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
