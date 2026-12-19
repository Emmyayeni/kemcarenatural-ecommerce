import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/permissions";
import { logoutAction } from "@/app/(auth)/actions";
import { ExternalLink } from "lucide-react";
import {
  AdminSidebarNav,
  AdminMobileDrawer,
  AdminQuickSearch,
  AdminBreadcrumbs,
  AdminSignOutButton,
} from "@/components/admin/AdminNavClient";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="flex h-dvh overflow-hidden bg-[#F5F5F7]">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-forest focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>
      {/* Sidebar (Desktop) */}
      <aside className="hidden h-dvh w-60 shrink-0 flex-col border-r border-black/[0.06] bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-black/[0.06] px-5">
          <div className="relative h-8 w-8 overflow-hidden rounded-full border border-black/[0.08] bg-white shrink-0">
            <Image
              src="/images/logo-badge-christmas.jpg"
              alt="Kemcare Natural"
              width={32}
              height={32}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-charcoal tracking-tight leading-none">
              Kemcare
            </p>
            <p className="mt-1 text-[11px] text-muted-grey">
              Admin
            </p>
          </div>
        </div>

        <AdminSidebarNav />

        {/* Sidebar Footer */}
        <div className="border-t border-black/[0.06] p-3.5 space-y-2 bg-[#FBFBFD]">
          <Link
            href="/"
            className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-charcoal/80 hover:bg-[#F5F5F7] hover:text-charcoal transition-colors"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5 text-muted-grey" />
          </Link>
          <div className="flex items-center justify-between px-2.5 pt-0.5">
            <div className="truncate">
              <p className="text-xs font-semibold text-charcoal truncate">
                {admin.name || "Administrator"}
              </p>
              <p className="text-[11px] text-muted-grey truncate">
                {admin.email}
              </p>
            </div>
            <AdminSignOutButton logoutAction={logoutAction} />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Top bar — solid, crisp, no glass */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-black/[0.06] bg-white px-6 sm:px-8">
          <div className="flex items-center gap-3 sm:gap-4">
            <AdminMobileDrawer
              adminName={admin.name || "Administrator"}
              adminEmail={admin.email || ""}
              logoutAction={logoutAction}
            />

            <div className="lg:hidden flex items-center gap-2 font-bold text-forest font-heading">
              <div className="relative h-7 w-7 overflow-hidden rounded-full border border-sage/70 bg-white">
                <Image
                  src="/images/logo-badge-christmas.jpg"
                  alt="Kemcare"
                  width={28}
                  height={28}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="text-sm">Kemcare Admin</span>
            </div>

            <AdminBreadcrumbs />
            <AdminQuickSearch />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-grey hover:bg-[#F5F5F7] hover:text-charcoal transition-colors"
            >
              <span>Storefront</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </header>

        {/* Dashboard Page View */}
        <main
          id="admin-main-content"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 sm:p-8 lg:p-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
