"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import { createLocalStorageStore } from "@/lib/local-storage-store";

export interface WishlistItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl?: string;
  categoryName?: string;
  availableStock: number;
}

interface WishlistContextType {
  items: WishlistItem[];
  toggleWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const WISHLIST_STORAGE_KEY = "kemcare_wishlist_v1";
const wishlistStore = createLocalStorageStore<WishlistItem[]>(
  WISHLIST_STORAGE_KEY,
  []
);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    wishlistStore.subscribe,
    wishlistStore.getSnapshot,
    wishlistStore.getServerSnapshot
  );

  const isInWishlist = (productId: string) =>
    items.some((item) => item.productId === productId);

  const toggleWishlist = (item: WishlistItem) => {
    wishlistStore.update((prev) => {
      if (prev.some((i) => i.productId === item.productId)) {
        return prev.filter((i) => i.productId !== item.productId);
      }
      return [item, ...prev];
    });
  };

  const removeFromWishlist = (productId: string) => {
    wishlistStore.update((prev) =>
      prev.filter((i) => i.productId !== productId)
    );
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        toggleWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
