"use client";

import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CategoryOption {
  name: string;
  slug: string;
}

interface ShopMobileFiltersProps {
  categories?: CategoryOption[];
  activeCategory?: string;
  activeSort?: string;
  searchQuery?: string;
  inStockOnly?: boolean;
  totalCount: number;
}

const DEFAULT_CATEGORIES: CategoryOption[] = [
  { name: "Herbal Extracts", slug: "herbal-extracts" },
  { name: "Natural Teas", slug: "natural-teas" },
  { name: "Botanical Oils", slug: "botanical-oils" },
  { name: "Body & Balms", slug: "body-balms" },
];

const SORTS = [
  { label: "Recommended", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

export function ShopMobileFilters({
  categories,
  activeCategory = "",
  activeSort = "newest",
  searchQuery,
  inStockOnly = false,
  totalCount,
}: ShopMobileFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const categoryItems: CategoryOption[] = [
    { name: "All Products", slug: "" },
    ...(categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES),
  ];

  const activeFilterCount =
    (activeCategory ? 1 : 0) +
    (activeSort !== "newest" ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open filters and sort"
        className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-light-border bg-white px-3.5 text-xs font-semibold text-charcoal transition-colors hover:border-forest/30 hover:text-forest sm:hidden"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-forest" />
        <span>Filter</span>
        {activeFilterCount > 0 && (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex sm:hidden">
          <div
            className="fixed inset-0 bg-charcoal/45 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          />

          <div className="relative mt-auto flex max-h-[85vh] w-full flex-col rounded-t-3xl bg-ivory p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-light-border pb-4">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-charcoal font-heading">
                  Filter &amp; Sort
                </h3>
                <p className="text-xs text-muted-grey">
                  {totalCount} {totalCount === 1 ? "formulation" : "formulations"} available
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close filters"
                className="rounded-full bg-white p-2 text-charcoal/60 transition-colors hover:bg-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 space-y-6">
              {/* Category Filter */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-grey">
                  Categories
                </span>
                <div className="space-y-1.5">
                  {categoryItems.map((cat) => {
                    const isSelected = (activeCategory || "") === cat.slug;
                    const qs = new URLSearchParams({
                      ...(cat.slug ? { category: cat.slug } : {}),
                      ...(searchQuery ? { search: searchQuery } : {}),
                      ...(activeSort !== "newest" ? { sort: activeSort } : {}),
                      ...(inStockOnly ? { inStock: "1" } : {}),
                    }).toString();

                    return (
                      <Link
                        key={cat.slug || "all"}
                        href={qs ? `/shop?${qs}` : "/shop"}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "border-forest bg-forest text-white"
                            : "border-light-border bg-white text-charcoal/80 hover:border-forest/30"
                        }`}
                      >
                        <span>{cat.name}</span>
                        {isSelected && <Check className="h-4 w-4" />}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Availability Filter */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-grey">
                  Availability
                </span>
                <Link
                  href={`/shop?${new URLSearchParams({
                    ...(activeCategory ? { category: activeCategory } : {}),
                    ...(searchQuery ? { search: searchQuery } : {}),
                    ...(activeSort !== "newest" ? { sort: activeSort } : {}),
                    ...(!inStockOnly ? { inStock: "1" } : {}),
                  }).toString()}`}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
                    inStockOnly
                      ? "border-forest bg-forest text-white"
                      : "border-light-border bg-white text-charcoal/80 hover:border-forest/30"
                  }`}
                >
                  <span>In Stock Only</span>
                  {inStockOnly && <Check className="h-4 w-4" />}
                </Link>
              </div>

              {/* Sort Filter */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-grey">
                  Sort Order
                </span>
                <div className="space-y-1.5">
                  {SORTS.map((s) => {
                    const isSelected = activeSort === s.value;
                    const qs = new URLSearchParams({
                      ...(activeCategory ? { category: activeCategory } : {}),
                      ...(searchQuery ? { search: searchQuery } : {}),
                      ...(s.value !== "newest" ? { sort: s.value } : {}),
                      ...(inStockOnly ? { inStock: "1" } : {}),
                    }).toString();

                    return (
                      <Link
                        key={s.value}
                        href={qs ? `/shop?${qs}` : "/shop"}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "border-forest bg-forest text-white"
                            : "border-light-border bg-white text-charcoal/80 hover:border-forest/30"
                        }`}
                      >
                        <span>{s.label}</span>
                        {isSelected && <Check className="h-4 w-4" />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-t border-light-border pt-4">
              {activeFilterCount > 0 && (
                <Link
                  href="/shop"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full border border-light-border bg-white px-4 py-2.5 text-xs font-semibold text-charcoal"
                >
                  Reset
                </Link>
              )}
              <Button
                size="lg"
                className="flex-1 rounded-full bg-forest text-white shadow-none hover:bg-deep-forest"
                onClick={() => setIsOpen(false)}
              >
                View {totalCount} Products
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
