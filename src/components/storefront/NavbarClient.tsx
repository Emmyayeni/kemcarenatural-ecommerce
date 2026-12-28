"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search, X, ArrowRight, Leaf, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";

const shopCategories = [
  { label: "All Products", href: "/shop" },
  { label: "Herbal Teas & Infusions", href: "/shop?category=natural-teas" },
  { label: "Herbal Extracts & Powders", href: "/shop?category=herbal-extracts" },
  { label: "Pure Botanical Oils", href: "/shop?category=botanical-oils" },
  { label: "Body Butters & Balms", href: "/shop?category=body-balms" },
];

const POPULAR_SEARCHES = [
  "Moringa",
  "Herbal Tea",
  "Neem Oil",
  "Shea Butter",
];

interface SearchResultItem {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  categoryName?: string;
}

export function NavbarLinks() {
  const pathname = usePathname();
  const [shopOpen, setShopOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav className="hidden md:flex items-center gap-6 lg:gap-10 text-[14px] font-medium text-charcoal/80">
      <Link
        href="/"
        className={`relative py-1 transition-colors hover:text-forest ${
          isActive("/") ? "text-forest font-semibold" : ""
        }`}
      >
        Home
        {isActive("/") && (
          <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-forest rounded-full" />
        )}
      </Link>

      {/* Shop Dropdown */}
      <div
        className="relative"
        onFocus={() => setShopOpen(true)}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setShopOpen(false); }}
        onKeyDown={(event) => { if (event.key === "Escape") setShopOpen(false); }}
        onMouseEnter={() => setShopOpen(true)}
        onMouseLeave={() => setShopOpen(false)}
      >
        <Link
          href="/shop"
          onClick={() => setShopOpen(false)}
          aria-expanded={shopOpen}
          className={`relative flex items-center gap-1 py-1 transition-colors hover:text-forest ${
            isActive("/shop") || isActive("/product")
              ? "text-forest font-semibold"
              : ""
          }`}
        >
          <span>Shop</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          {(isActive("/shop") || isActive("/product")) && (
            <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-forest rounded-full" />
          )}
        </Link>

        <AnimatePresence>
          {shopOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute left-0 top-full pt-2.5 w-60 z-50"
            >
              <div className="rounded-2xl border border-light-border bg-white p-2 shadow-xl shadow-charcoal/5">
                {shopCategories.map((cat) => (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onClick={() => setShopOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 text-xs font-medium text-charcoal/85 hover:bg-sage/70 hover:text-forest transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Link
        href="/about"
        className={`relative py-1 transition-colors hover:text-forest ${
          isActive("/about") ? "text-forest font-semibold" : ""
        }`}
      >
        About
        {isActive("/about") && (
          <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-forest rounded-full" />
        )}
      </Link>

      <Link
        href="/journal"
        className={`relative py-1 transition-colors hover:text-forest ${
          isActive("/journal") ? "text-forest font-semibold" : ""
        }`}
      >
        Journal
        {isActive("/journal") && (
          <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-forest rounded-full" />
        )}
      </Link>

      <Link
        href="/contact"
        className={`relative py-1 transition-colors hover:text-forest ${
          isActive("/contact") ? "text-forest font-semibold" : ""
        }`}
      >
        Contact
        {isActive("/contact") && (
          <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-forest rounded-full" />
        )}
      </Link>
    </nav>
  );
}

export function NavbarSearchButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const panel = dialog.current;
    panel?.showModal();
    panel?.querySelector("input")?.focus();
    return () => panel?.close();
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(Array.isArray(data.products) ? data.products : []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const visibleResults = query.trim().length >= 2 ? results : [];
  const isSearching = query.trim().length >= 2 && loading;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    router.push(`/shop?search=${encodeURIComponent(query.trim())}`);
    setQuery("");
  };

  const closeAndReset = () => {
    setOpen(false);
    setQuery("");
    setResults([]);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search products"
        className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal hover:bg-sage/60 hover:text-forest transition-colors"
      >
        <Search className="h-[18px] w-[18px] stroke-[1.75]" />
      </button>

      <dialog ref={dialog} className="kem-search" aria-label="Search products" data-lenis-prevent onCancel={closeAndReset}>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAndReset}
            className="fixed inset-0 z-50 flex items-start justify-center bg-charcoal/40 backdrop-blur-xs pt-20 sm:pt-24 px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-light-border bg-white shadow-2xl"
            >
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-b border-light-border/75 px-4 py-3"
              >
                {isSearching ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-forest" />
                ) : (
                  <Search className="h-4 w-4 shrink-0 text-muted-grey" />
                )}
                <input
                  type="text"
                  aria-label="Search products"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search herbal teas, moringa, neem oil, shea butter..."
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-charcoal placeholder:text-muted-grey focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search text"
                    className="rounded-full p-1 text-muted-grey hover:bg-ivory hover:text-charcoal"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-white hover:bg-deep-forest transition-colors"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={closeAndReset}
                  aria-label="Close search"
                  className="rounded-full p-1.5 text-muted-grey hover:bg-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              <div className="max-h-[60vh] overflow-y-auto p-4">
                {query.trim().length < 2 ? (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-grey">
                      Popular Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="rounded-full border border-light-border bg-ivory px-3.5 py-1.5 text-xs font-medium text-charcoal transition-colors hover:border-forest/35 hover:bg-sage/60 hover:text-forest"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : visibleResults.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-grey">
                      Matching Formulations
                    </p>
                    <div className="divide-y divide-light-border/60">
                      {visibleResults.map((item) => {
                        const price = item.salePrice ?? item.basePrice;
                        return (
                          <Link
                            key={item.id}
                            href={`/product/${item.slug}`}
                            onClick={closeAndReset}
                            className="flex items-center gap-3.5 py-2.5 transition-colors hover:bg-ivory/70 rounded-xl px-2 -mx-2"
                          >
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sage/40">
                              {item.imageUrl ? (
                                <Image
                                  src={item.imageUrl}
                                  alt={item.name}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-forest/40">
                                  <Leaf className="h-4 w-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              {item.categoryName && (
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-forest/75">
                                  {item.categoryName}
                                </p>
                              )}
                              <p className="truncate text-sm font-semibold text-charcoal font-heading">
                                {item.name}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-bold text-forest">
                              {formatPrice(price)}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                    <div className="pt-2">
                      <Link
                        href={`/shop?search=${encodeURIComponent(query.trim())}`}
                        onClick={closeAndReset}
                        className="flex items-center justify-center gap-1.5 rounded-full bg-sage/60 py-2 text-xs font-semibold text-forest transition-colors hover:bg-sage"
                      >
                        <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ) : !isSearching ? (
                  <p className="py-6 text-center text-xs text-muted-grey">
                    No formulations matched &ldquo;{query.trim()}&rdquo;. Press Search to browse all products.
                  </p>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </dialog>
    </>
  );
}
