import { requireAdmin } from "@/lib/permissions";
import { getInventoryOverviewAdmin } from "@/services/inventory.service";
import {
  InventoryManager,
  type InventoryBalanceRow,
  type InventoryMovementRow,
} from "@/components/admin/InventoryManager";

export const instant = false;

export default async function AdminInventoryPage() {
  await requireAdmin();

  let liveItems: InventoryBalanceRow[] = [];
  let liveMovements: InventoryMovementRow[] = [];

  try {
    const { balances, movements } = await getInventoryOverviewAdmin();

    liveItems = balances.map((b) => {
      const status: InventoryBalanceRow["status"] =
        b.availableQuantity <= 0
          ? "OUT_OF_STOCK"
          : b.availableQuantity <= b.lowStockThreshold
          ? "LOW_STOCK"
          : "HEALTHY";

      return {
        id: b.id,
        name: b.product?.name ?? "Botanical Product",
        sku: b.product?.sku ?? b.productId,
        physical: b.physicalStock,
        reserved: b.reservedQuantity,
        available: b.availableQuantity,
        threshold: b.lowStockThreshold,
        status,
        isLive: true,
      };
    });

    liveMovements = movements.map((m) => ({
      id: m.id,
      sku: m.product?.sku ?? m.productId,
      type: m.movementType,
      change: `${m.quantityChange > 0 ? "+" : ""}${m.quantityChange} units`,
      prev: m.previousStock,
      curr: m.newStock,
      reason: m.reason,
      time: new Date(m.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      }),
    }));
  } catch (err) {
    console.error("Failed to load live inventory:", err);
  }

  return (
    <InventoryManager
      items={liveItems}
      movements={liveMovements}
    />
  );
}
