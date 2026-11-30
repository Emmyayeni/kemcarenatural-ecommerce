"use client";

import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ShopMobileFiltersProps {
  activeCategory?: string;
  activeSort?: string;
  searchQuery?: string;
  totalCount: number;
}

const CATEGORIES = [
  { name: "All Products", slug: "" },
  { name: "Herbal Extracts & Powders", slug: "herbal-extracts" },
  { name: "Natural Wellness Teas", slug: "natural-teas" },
  { name: "Pure Botanical Oils", slug: "botanical-oils" },
  { name: "Organic Body & Balms", slug: "body-balms" },
];

const SORTS = [
  { label: "Newest Arrivals", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

export function ShopMobileFilters({
  activeCategory = "",
  activeSort = "newest",
  searchQuery,
  totalCount,
}: ShopMobileFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 rounded-full border border-light-border bg-white px-4 py-2 text-xs font-semibold text-charcoal sm:hidden shadow-2xs"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-forest" />
        <span>Filters & Sort</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex sm:hidden">
          <div
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          />

          <div className="relative mt-auto flex max-h-[85vh] w-full flex-col rounded-t-3xl bg-cream p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-light-border pb-4">
              <div>
                <h3 className="text-base font-bold text-charcoal font-heading">
                  Filter & Sort
                </h3>
                <p className="text-xs text-muted-grey">
                  {totalCount} products available
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full p-2 text-charcoal/60 hover:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-6 space-y-6">
              {/* Category Filter */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-charcoal/70">
                  Categories
                </span>
                <div className="space-y-1.5">
                  {CATEGORIES.map((cat) => {
                    const isSelected = (activeCategory || "") === cat.slug;
                    return (
                      <Link
                        key={cat.slug}
                        href={`/shop?${new URLSearchParams({
                          ...(cat.slug ? { category: cat.slug } : {}),
                          ...(searchQuery ? { search: searchQuery } : {}),
                          sort: activeSort,
                        }).toString()}`}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "bg-forest text-white"
                            : "bg-white text-charcoal border border-light-border"
                        }`}
                      >
                        <span>{cat.name}</span>
                        {isSelected && <Check className="h-4 w-4" />}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Sort Filter */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-charcoal/70">
                  Sort Order
                </span>
                <div className="space-y-1.5">
                  {SORTS.map((s) => {
                    const isSelected = activeSort === s.value;
                    return (
                      <Link
                        key={s.value}
                        href={`/shop?${new URLSearchParams({
                          ...(activeCategory ? { category: activeCategory } : {}),
                          ...(searchQuery ? { search: searchQuery } : {}),
                          sort: s.value,
                        }).toString()}`}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "bg-forest text-white"
                            : "bg-white text-charcoal border border-light-border"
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

            <div className="pt-4 border-t border-light-border">
              <Button
                size="lg"
                className="w-full"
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
