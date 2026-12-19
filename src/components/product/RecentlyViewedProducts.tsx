"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ProductCard } from "@/components/product/ProductCard";

const STORAGE_KEY = "kemcare_recently_viewed";
const STORAGE_EVENT = "kemcare-recent-updated";
const MAX_STORED = 5;
const EMPTY_RECENT: RecentlyViewedItem[] = [];

export interface RecentlyViewedItem {
  id: string;
  name: string;
  slug: string;
  categoryName?: string;
  basePrice: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  stock?: number;
}

let cachedRaw: string | null = null;
let cachedParsed: RecentlyViewedItem[] = EMPTY_RECENT;

function readRecentSnapshot(): RecentlyViewedItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_RECENT;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed)
      ? parsed.filter((item) => item?.id && item?.slug && item?.name)
      : EMPTY_RECENT;
    return cachedParsed;
  } catch {
    return EMPTY_RECENT;
  }
}

function getServerSnapshot(): RecentlyViewedItem[] {
  return EMPTY_RECENT;
}

function subscribeRecent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

export function RecentlyViewedProducts({
  currentProduct,
}: {
  currentProduct: RecentlyViewedItem;
}) {
  const storedItems = useSyncExternalStore(
    subscribeRecent,
    readRecentSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    try {
      const existing = readRecentSnapshot();
      if (existing[0]?.id === currentProduct.id) return;

      const updated = [
        currentProduct,
        ...existing.filter((item) => item.id !== currentProduct.id),
      ].slice(0, MAX_STORED);

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [currentProduct]);

  const recentItems = storedItems
    .filter((item) => item.id !== currentProduct.id)
    .slice(0, 4);

  if (recentItems.length === 0) return null;

  return (
    <section className="mt-14 border-t border-light-border/75 pt-12 sm:mt-16 sm:pt-14">
      <div className="mb-7">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
          Continue Exploring
        </span>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl font-heading">
          Recently Viewed
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
        {recentItems.map((item) => (
          <ProductCard
            key={item.id}
            id={item.id}
            name={item.name}
            slug={item.slug}
            categoryName={item.categoryName}
            basePrice={item.basePrice}
            salePrice={item.salePrice}
            imageUrl={item.imageUrl}
            stock={item.stock ?? 10}
            isAvailable={(item.stock ?? 10) > 0}
          />
        ))}
      </div>
    </section>
  );
}
