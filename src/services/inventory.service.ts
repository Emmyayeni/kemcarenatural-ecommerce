"use server";

import { db, transactionDb } from "@/db";
import { inventory, inventoryMovements, auditLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/permissions";
import { revalidatePath } from "next/cache";

export async function getInventoryOverviewAdmin() {
  await requireAdmin();

  const [balances, movements] = await Promise.all([
    db.query.inventory.findMany({
      with: {
        product: true,
      },
    }),
    db.query.inventoryMovements.findMany({
      with: {
        product: true,
      },
      orderBy: [desc(inventoryMovements.createdAt)],
      limit: 30,
    }),
  ]);

  return { balances, movements };
}

export async function adjustInventoryStock(input: {
  inventoryId: string;
  movementType:
    | "RESTOCK"
    | "MANUAL_ADJUSTMENT"
    | "DAMAGED_OR_LOST"
    | "RETURN";
  quantityDelta: number;
  reason: string;
}): Promise<{ success: boolean; error?: string }> {
  const admin = await requireAdmin();

  if (!input.inventoryId || !input.reason.trim()) {
    return { success: false, error: "Product and reason are required." };
  }
  if (!Number.isInteger(input.quantityDelta) || input.quantityDelta === 0) {
    return { success: false, error: "Quantity change must be a non-zero integer." };
  }

  try {
    const res = await transactionDb.transaction(async (tx) => {
      const [row] = await tx
        .select()
        .from(inventory)
        .where(eq(inventory.id, input.inventoryId))
        .limit(1);

      if (!row) {
        return { success: false, error: "Inventory record not found." };
      }

      const nextPhysical = Math.max(0, row.physicalStock + input.quantityDelta);
      const nextAvailable = Math.max(0, nextPhysical - row.reservedQuantity);

      await tx
        .update(inventory)
        .set({
          physicalStock: nextPhysical,
          availableQuantity: nextAvailable,
          updatedAt: new Date(),
        })
        .where(eq(inventory.id, row.id));

      await tx.insert(inventoryMovements).values({
        productId: row.productId,
        variantId: row.variantId,
        movementType: input.movementType,
        quantityChange: input.quantityDelta,
        previousStock: row.physicalStock,
        newStock: nextPhysical,
        reason: input.reason.trim(),
        adjustedBy: admin.id,
      });

      await tx.insert(auditLogs).values({
        actorId: admin.id,
        action: "inventory.adjust",
        resourceType: "inventory",
        resourceId: row.id,
        details: {
          movementType: input.movementType,
          quantityDelta: input.quantityDelta,
          previousStock: row.physicalStock,
          newStock: nextPhysical,
          reason: input.reason.trim(),
        },
      });

      return { success: true };
    });

    if (res.success) {
      revalidatePath("/admin/inventory");
      revalidatePath("/admin/products");
    }

    return res;
  } catch (err) {
    console.error("adjustInventoryStock error:", err);
    return { success: false, error: "Failed to record stock adjustment." };
  }
}
