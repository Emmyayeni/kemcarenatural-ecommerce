"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart/CartContext";
import { CartDrawer } from "./CartDrawer";

export function CartNavButton() {
  const { totalItems } = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        aria-label={`Open shopping cart (${totalItems} items)`}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-charcoal hover:bg-sage/60 hover:text-forest transition-colors"
      >
        <motion.div
          key={`icon-${totalItems}`}
          initial={totalItems > 0 ? { rotate: -12, scale: 1.12 } : false}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 450, damping: 18 }}
        >
          <ShoppingCart className="h-[18px] w-[18px] stroke-[1.75]" />
        </motion.div>

        <AnimatePresence mode="popLayout">
          <motion.span
            key={totalItems}
            initial={{ scale: 0.55, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 550, damping: 22 }}
            className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white"
          >
            {totalItems}
          </motion.span>
        </AnimatePresence>
      </button>

      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
