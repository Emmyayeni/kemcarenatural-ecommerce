"use client";

import { useState } from "react";
import {
  Boxes,
  Plus,
  History,
  ArrowDownRight,
  ArrowUpRight,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adjustInventoryStock } from "@/services/inventory.service";

export interface InventoryBalanceRow {
  id: string;
  name: string;
  sku: string;
  physical: number;
  reserved: number;
  available: number;
  threshold: number;
  status: "HEALTHY" | "LOW_STOCK" | "OUT_OF_STOCK";
  isLive: boolean;
}

export interface InventoryMovementRow {
  id: string;
  sku: string;
  type: string;
  change: string;
  prev: number;
  curr: number;
  reason: string;
  time: string;
}

export function InventoryManager({
  items,
  movements,
}: {
  items: InventoryBalanceRow[];
  movements: InventoryMovementRow[];
}) {
  const liveItems = items.filter((i) => i.isLive);
  const [modalOpen, setModalOpen] = useState(false);
  const [inventoryId, setInventoryId] = useState(liveItems[0]?.id ?? "");
  const [movementType, setMovementType] = useState<
    "RESTOCK" | "MANUAL_ADJUSTMENT" | "DAMAGED_OR_LOST" | "RETURN"
  >("RESTOCK");
  const [quantityDelta, setQuantityDelta] = useState("10");
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsSaving(true);

    const parsedQty = parseInt(quantityDelta, 10);
    const signedDelta =
      movementType === "DAMAGED_OR_LOST" ? -Math.abs(parsedQty) : parsedQty;

    const res = await adjustInventoryStock({
      inventoryId,
      movementType,
      quantityDelta: signedDelta,
      reason,
    });

    if (res.success) {
      setFeedback({
        type: "success",
        message: "Stock adjustment recorded in inventory ledger.",
      });
      setReason("");
      setModalOpen(false);
    } else {
      setFeedback({
        type: "error",
        message: res.error ?? "Failed to adjust stock.",
      });
    }
    setIsSaving(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Stock Management
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Inventory & Stock Ledger
          </h1>
          <p className="text-xs text-muted-grey">
            Available stock is calculated as: Physical Stock − Reserved Stock.
          </p>
        </div>

        <Button
          size="sm"
          className="gap-1.5 self-start sm:self-auto shadow-xs"
          onClick={() => {
            setFeedback(null);
            if (liveItems.length > 0 && !inventoryId) {
              setInventoryId(liveItems[0].id);
            }
            setModalOpen(true);
          }}
          disabled={liveItems.length === 0}
        >
          <Plus className="h-3.5 w-3.5" />
          Record Stock Adjustment
        </Button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Stock Balances Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40">
          <h2 className="text-sm font-bold text-charcoal font-heading">
            Current SKU Stock Balances
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/20 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">SKU / Product</th>
                <th className="py-3.5 px-4 font-semibold text-center">Physical</th>
                <th className="py-3.5 px-4 font-semibold text-center">Reserved</th>
                <th className="py-3.5 px-4 font-semibold text-center font-bold text-forest">
                  Available
                </th>
                <th className="py-3.5 px-4 font-semibold text-center">Threshold</th>
                <th className="py-3.5 px-6 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6">
                    <p className="font-bold text-charcoal font-heading">{item.name}</p>
                    <p className="font-mono text-[10px] text-muted-grey">{item.sku}</p>
                  </td>
                  <td className="py-3.5 px-4 text-center font-semibold text-charcoal">
                    {item.physical}
                  </td>
                  <td className="py-3.5 px-4 text-center text-amber-700 font-semibold">
                    {item.reserved}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-forest text-sm">
                    {item.available}
                  </td>
                  <td className="py-3.5 px-4 text-center text-muted-grey">
                    {item.threshold}
                  </td>
                  <td className="py-3.5 px-6 text-center">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.status === "HEALTHY"
                          ? "bg-emerald-100 text-emerald-800"
                          : item.status === "LOW_STOCK"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Ledger */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40 flex items-center gap-2">
          <History className="h-4 w-4 text-forest" />
          <h2 className="text-sm font-bold text-charcoal font-heading">
            Recent Inventory Movement Ledger
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border text-muted-grey">
              <tr>
                <th className="py-3 px-6 font-semibold">SKU</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold text-center">Delta</th>
                <th className="py-3 px-4 font-semibold text-center">Prev → New</th>
                <th className="py-3 px-4 font-semibold">Reason / Reference</th>
                <th className="py-3 px-6 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {movements.map((mov) => (
                <tr key={mov.id} className="hover:bg-cream/30 transition-colors">
                  <td className="py-3 px-6 font-mono font-bold text-charcoal">
                    {mov.sku}
                  </td>
                  <td className="py-3 px-4">
                    <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                      {mov.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold">
                    <span
                      className={`inline-flex items-center gap-0.5 ${
                        mov.change.startsWith("+")
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {mov.change.startsWith("+") ? (
                        <ArrowUpRight className="h-3 w-3" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3" />
                      )}
                      {mov.change}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-muted-grey">
                    {mov.prev} → <strong className="text-charcoal">{mov.curr}</strong>
                  </td>
                  <td className="py-3 px-4 text-charcoal/80">{mov.reason}</td>
                  <td className="py-3 px-6 text-right text-muted-grey">{mov.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Stock Adjustment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-light-border bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-light-border pb-3">
              <div className="flex items-center gap-2">
                <Boxes className="h-4 w-4 text-forest" />
                <h3 className="text-base font-bold text-charcoal font-heading">
                  Record Stock Adjustment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-muted-grey hover:bg-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Product / SKU
                </label>
                <select
                  value={inventoryId}
                  onChange={(e) => setInventoryId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                  required
                >
                  {liveItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.sku} — {item.name} (Avail: {item.available})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Movement Type
                </label>
                <select
                  value={movementType}
                  onChange={(e) =>
                    setMovementType(
                      e.target.value as
                        | "RESTOCK"
                        | "MANUAL_ADJUSTMENT"
                        | "DAMAGED_OR_LOST"
                        | "RETURN"
                    )
                  }
                  className="flex h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                >
                  <option value="RESTOCK">RESTOCK (+)</option>
                  <option value="RETURN">CUSTOMER RETURN (+)</option>
                  <option value="MANUAL_ADJUSTMENT">MANUAL ADJUSTMENT (+ / -)</option>
                  <option value="DAMAGED_OR_LOST">DAMAGED OR LOST (-)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Quantity Change
                </label>
                <Input
                  type="number"
                  value={quantityDelta}
                  onChange={(e) => setQuantityDelta(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Reason / Batch Reference
                </label>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. New harvest batch milling received"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSaving}>
                  {isSaving ? "Recording..." : "Save Adjustment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
