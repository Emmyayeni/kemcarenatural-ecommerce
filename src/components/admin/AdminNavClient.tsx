"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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
  Truck,
  Search,
  Menu,
  X,
  ExternalLink,
  LogOut,
  Plus,
  ArrowRight,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  keywords?: string[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        keywords: ["overview", "home", "kpi", "summary"],
      },
      {
        label: "Analytics",
        href: "/admin/analytics",
        icon: BarChart3,
        keywords: ["revenue", "charts", "trends", "metrics"],
      },
    ],
  },
  {
    title: "Store Management",
    items: [
      {
        label: "Products",
        href: "/admin/products",
        icon: Package,
        keywords: ["sku", "catalogue", "items", "herbal"],
      },
      {
        label: "Categories",
        href: "/admin/categories",
        icon: Tags,
        keywords: ["collections", "tags"],
      },
      {
        label: "Inventory",
        href: "/admin/inventory",
        icon: Boxes,
        keywords: ["stock", "ledger", "low stock", "quantity"],
      },
    ],
  },
  {
    title: "Sales & Finance",
    items: [
      {
        label: "Orders",
        href: "/admin/orders",
        icon: ShoppingCart,
        keywords: ["fulfilment", "purchases", "tracking", "invoice"],
      },
      {
        label: "Payments",
        href: "/admin/payments",
        icon: CreditCard,
        keywords: ["paystack", "opay", "transactions", "refunds", "reconcile"],
      },
      {
        label: "Customers",
        href: "/admin/customers",
        icon: Users,
        keywords: ["accounts", "buyers", "users"],
      },
    ],
  },
  {
    title: "Content & Editorial",
    items: [
      {
        label: "Blog",
        href: "/admin/blog",
        icon: FileText,
        keywords: ["articles", "journal", "posts"],
      },
    ],
  },
  {
    title: "Marketing & Growth",
    items: [
      {
        label: "Promotions",
        href: "/admin/marketing",
        icon: Megaphone,
        keywords: ["discounts", "promo", "coupons", "codes"],
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Delivery",
        href: "/admin/delivery",
        icon: Truck,
        keywords: ["shipping", "dispatch", "zones", "riders"],
      },
      {
        label: "Reports",
        href: "/admin/reports",
        icon: FileSpreadsheet,
        keywords: ["csv", "export", "audit"],
      },
    ],
  },
  {
    title: "Configuration",
    items: [
      {
        label: "Settings",
        href: "/admin/settings",
        icon: Settings,
        keywords: ["store", "config", "preferences"],
      },
    ],
  },
];

const QUICK_ACTIONS: NavItem[] = [
  {
    label: "Add New Product",
    href: "/admin/products/new",
    icon: Plus,
    keywords: ["create product", "new sku"],
  },
  {
    label: "Write Blog Article",
    href: "/admin/blog/new",
    icon: Plus,
    keywords: ["new post", "create article"],
  },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarNavGroups({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4">
      {ADMIN_NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-0.5">
          <p className="px-3 pb-1 text-[11px] font-medium text-muted-grey">
            {group.title}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-forest focus-visible:outline-offset-2 ${
                  active
                    ? "bg-forest/10 font-semibold text-forest"
                    : "font-medium text-charcoal/75 hover:bg-[#F5F5F7] hover:text-charcoal"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-forest" : "text-charcoal/50"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AdminSignOutButton({
  logoutAction,
}: {
  logoutAction: () => Promise<void>;
}) {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        title="Sign out of Admin"
        aria-label="Sign out of Admin"
        onClick={(e) => {
          if (!window.confirm("Sign out of Kemcare Admin?")) {
            e.preventDefault();
          }
        }}
        className="rounded-lg p-2 text-charcoal/60 hover:bg-red-50 hover:text-red-700 transition-colors focus-visible:outline-2 focus-visible:outline-red-600 focus-visible:outline-offset-2"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </form>
  );
}

export function AdminBreadcrumbs() {
  const pathname = usePathname();

  const segments = pathname
    .replace(/^\/admin\/?/, "")
    .split("/")
    .filter(Boolean);

  const labelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const group of ADMIN_NAV_GROUPS) {
      for (const item of group.items) {
        const slug = item.href.replace(/^\/admin\/?/, "");
        if (slug) map.set(slug, item.label);
      }
    }
    map.set("new", "New");
    return map;
  }, []);

  if (segments.length === 0) {
    return (
      <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-xs">
        <span className="font-semibold text-charcoal">Admin</span>
        <ChevronRight className="h-3.5 w-3.5 text-muted-grey" />
        <span className="font-semibold text-forest">Dashboard</span>
      </nav>
    );
  }

  return (
    <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-xs">
      <Link
        href="/admin"
        className="font-medium text-muted-grey hover:text-forest transition-colors"
      >
        Admin
      </Link>
      {segments.map((seg, idx) => {
        const href = `/admin/${segments.slice(0, idx + 1).join("/")}`;
        const isLast = idx === segments.length - 1;
        const label =
          labelMap.get(seg) ??
          (seg.length > 14 ? "Details" : seg.charAt(0).toUpperCase() + seg.slice(1));
        return (
          <span key={href} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-muted-grey" />
            {isLast ? (
              <span className="font-semibold text-forest">{label}</span>
            ) : (
              <Link
                href={href}
                className="font-medium text-muted-grey hover:text-forest transition-colors"
              >
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function AdminSidebarNav() {
  return <SidebarNavGroups />;
}

export function AdminMobileDrawer({
  adminName,
  adminEmail,
  logoutAction,
}: {
  adminName: string;
  adminEmail: string;
  logoutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open admin navigation"
        className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-light-border bg-white text-charcoal hover:bg-sage/50 transition-colors"
      >
        <Menu className="h-4 w-4" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setOpen(false)}
          />
          <aside className="relative z-10 flex h-dvh w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-light-border px-5">
              <div className="flex items-center gap-2.5">
                <div className="relative h-8 w-8 overflow-hidden rounded-full border border-sage/70 bg-white">
                  <Image
                    src="/images/logo-badge-christmas.jpg"
                    alt="Kemcare Natural"
                    width={32}
                    height={32}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-charcoal font-heading leading-none">
                    Kemcare Admin
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-grey">
                    Operations Control
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close admin navigation"
                className="rounded-lg p-1.5 text-charcoal/70 hover:bg-sage/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <SidebarNavGroups onNavigate={() => setOpen(false)} />

            <div className="border-t border-light-border p-4 space-y-2 bg-cream/40">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-charcoal/80 hover:bg-white transition-colors"
              >
                <span>Public Storefront</span>
                <ExternalLink className="h-3.5 w-3.5 text-forest" />
              </Link>
              <div className="flex items-center justify-between px-3 pt-1">
                <div className="truncate">
                  <p className="text-xs font-bold text-charcoal truncate">
                    {adminName}
                  </p>
                  <p className="text-[10px] text-muted-grey truncate">
                    {adminEmail}
                  </p>
                </div>
                <AdminSignOutButton logoutAction={logoutAction} />
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export function AdminQuickSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const allTargets = useMemo(() => {
    const navItems = ADMIN_NAV_GROUPS.flatMap((g) =>
      g.items.map((item) => ({ ...item, group: g.title }))
    );
    const actionItems = QUICK_ACTIONS.map((item) => ({
      ...item,
      group: "Quick Actions",
    }));
    return [...actionItems, ...navItems];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allTargets.slice(0, 7);
    return allTargets.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords?.some((kw) => kw.includes(q))
    );
  }, [allTargets, query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <div className="flex items-center gap-2 rounded-lg border border-black/[0.08] bg-[#F5F5F7] px-3 py-1.5 text-xs text-charcoal focus-within:border-forest/40 focus-within:bg-white transition-colors">
        <Search className="h-3.5 w-3.5 text-muted-grey shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              inputRef.current?.blur();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((prev) =>
                results.length > 0 ? (prev + 1) % results.length : 0
              );
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((prev) =>
                results.length > 0
                  ? (prev - 1 + results.length) % results.length
                  : 0
              );
            } else if (e.key === "Enter" && results[activeIndex]) {
              e.preventDefault();
              navigateTo(results[activeIndex].href);
            }
          }}
          placeholder="Search pages & actions..."
          className="bg-transparent focus:outline-none text-xs w-44 lg:w-56 placeholder:text-muted-grey"
        />
        <kbd className="hidden lg:inline-flex items-center rounded border border-black/[0.08] bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted-grey">
          ⌘K
        </kbd>
      </div>

      {open && (
        <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-light-border bg-white p-2 shadow-lg z-50">
          {results.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-muted-grey">
              No matching admin sections.
            </p>
          ) : (
            <ul className="max-h-72 overflow-y-auto space-y-0.5">
              {results.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === activeIndex;
                return (
                  <li key={`${item.group}-${item.href}`}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-sage text-forest font-semibold"
                          : "text-charcoal hover:bg-cream"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 text-forest shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-muted-grey">
                        <span>{item.group}</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-1.5 flex items-center justify-between border-t border-light-border px-2.5 pt-1.5 text-[10px] text-muted-grey">
            <span>↑↓ Navigate · Enter Open</span>
            <span>Esc Close</span>
          </div>
        </div>
      )}
    </div>
  );
}
