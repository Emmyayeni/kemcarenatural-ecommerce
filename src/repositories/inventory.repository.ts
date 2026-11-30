import { eq, lte } from "drizzle-orm";
import { db } from "@/db";
import { inventory, inventoryMovements } from "@/db/schema";

export async function getInventoryByProductId(productId: string) {
  return db
    .select()
    .from(inventory)
    .where(eq(inventory.productId, productId))
    .limit(1);
}

export async function getLowStockItems() {
  return db.query.inventory.findMany({
    where: lte(inventory.availableQuantity, inventory.lowStockThreshold),
    with: {
      product: true,
      variant: true,
    },
  });
}

export async function recordInventoryMovement(params: {
  productId: string;
  variantId?: string | null;
  movementType:
    | "RESTOCK"
    | "SALE"
    | "RESERVATION"
    | "RESERVATION_RELEASE"
    | "RETURN"
    | "MANUAL_ADJUSTMENT"
    | "DAMAGED_OR_LOST";
  quantityChange: number;
  previousStock: number;
  newStock: number;
  reason: string;
  referenceId?: string;
  adjustedBy?: string;
}) {
  return db
    .insert(inventoryMovements)
    .values({
      productId: params.productId,
      variantId: params.variantId ?? null,
      movementType: params.movementType,
      quantityChange: params.quantityChange,
      previousStock: params.previousStock,
      newStock: params.newStock,
      reason: params.reason,
      referenceId: params.referenceId,
      adjustedBy: params.adjustedBy,
    })
    .returning();
}
