"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart/CartContext";

export function CartNavButton() {
  const { totalItems } = useCart();

  return (
    <Link
      href="/cart"
      aria-label="Shopping cart"
      className="relative flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-sm font-medium text-white hover:bg-deep-green transition-colors"
    >
      <ShoppingBag className="h-4 w-4" />
      <span className="text-xs font-semibold">{totalItems}</span>
    </Link>
  );
}
