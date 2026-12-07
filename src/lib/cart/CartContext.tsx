"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import { createLocalStorageStore } from "@/lib/local-storage-store";

export interface CartItem {
  productId: string;
  variantId?: string | null;
  name: string;
  slug: string;
  sku?: string;
  price: number; // minor units (Kobo)
  imageUrl?: string;
  quantity: number;
  availableStock: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string, variantId?: string | null) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string | null) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "kemcare_cart_items_v1";
const cartStore = createLocalStorageStore<CartItem[]>(CART_STORAGE_KEY, []);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot
  );

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    cartStore.update((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.productId === item.productId && i.variantId === (item.variantId ?? null)
      );

      if (existingIndex > -1) {
        const next = [...prev];
        const currentQty = next[existingIndex].quantity;
        const newQty = Math.min(
          currentQty + quantity,
          item.availableStock > 0 ? item.availableStock : currentQty + quantity
        );
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: newQty,
        };
        return next;
      }

      return [
        ...prev,
        {
          ...item,
          variantId: item.variantId ?? null,
          quantity: Math.min(quantity, item.availableStock > 0 ? item.availableStock : quantity),
        },
      ];
    });
  };

  const removeItem = (productId: string, variantId?: string | null) => {
    cartStore.update((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && i.variantId === (variantId ?? null))
      )
    );
  };

  const updateQuantity = (
    productId: string,
    quantity: number,
    variantId?: string | null
  ) => {
    if (quantity <= 0) {
      removeItem(productId, variantId);
      return;
    }

    cartStore.update((prev) =>
      prev.map((i) => {
        if (i.productId === productId && i.variantId === (variantId ?? null)) {
          return {
            ...i,
            quantity: Math.min(quantity, i.availableStock > 0 ? i.availableStock : quantity),
          };
        }
        return i;
      })
    );
  };

  const clearCart = () => {
    cartStore.update(() => []);
  };

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
