"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, Check, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateOrderFulfilmentStatus } from "@/services/order.service";

type FulfilmentStatus =
  | "UNFULFILLED"
  | "PROCESSING"
  | "READY_TO_SHIP"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED";

export function OrderFulfilmentManager({
  orderId,
  currentStatus,
  currentTracking,
}: {
  orderId: string;
  currentStatus: FulfilmentStatus;
  currentTracking?: string | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<FulfilmentStatus>(currentStatus);
  const [trackingNumber, setTrackingNumber] = useState(currentTracking || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setMessage(null);

    try {
      await updateOrderFulfilmentStatus(
        orderId,
        status,
        trackingNumber.trim() || undefined
      );
      setMessage("Order fulfilment status updated successfully.");
      router.refresh();
    } catch {
      setMessage("Failed to update order fulfilment.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <form
      onSubmit={handleUpdate}
      className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4"
    >
      <div className="flex items-center gap-2 border-b border-light-border pb-3">
        <Truck className="h-4 w-4 text-forest" />
        <h2 className="text-sm font-bold text-charcoal font-heading">
          Fulfilment & Dispatch Control
        </h2>
      </div>

      {message && (
        <div className="rounded-lg bg-sage/60 p-2.5 text-xs font-semibold text-deep-forest">
          {message}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase text-charcoal/70">
          Fulfilment Status
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as FulfilmentStatus)}
          className="flex h-10 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
        >
          <option value="UNFULFILLED">Unfulfilled</option>
          <option value="PROCESSING">Processing & Apothecary Packing</option>
          <option value="READY_TO_SHIP">Ready for Dispatch</option>
          <option value="SHIPPED">Handed to Courier (In Transit)</option>
          <option value="DELIVERED">Delivered to Customer</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="RETURNED">Returned</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase text-charcoal/70">
          Courier Tracking Number
        </label>
        <Input
          placeholder="e.g. GIG-LOS-90812 or SPEEDAF-8912"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          className="font-mono text-xs uppercase"
        />
        <p className="text-[11px] text-muted-grey">
          Customer will see this code when tracking in their portal.
        </p>
      </div>

      <Button
        type="submit"
        size="sm"
        disabled={isUpdating}
        className="w-full gap-1.5 shadow-xs"
      >
        <Check className="h-3.5 w-3.5" />
        {isUpdating ? "Updating..." : "Save Fulfilment Status"}
      </Button>
    </form>
  );
}
