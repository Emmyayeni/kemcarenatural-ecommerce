"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, X, CheckCircle2, AlertCircle, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { assignDeliveryDispatch } from "@/services/order.service";

export interface DeliveryOrderRow {
  id: string;
  orderNumber: string;
  customer: string;
  destination: string;
  courierName: string;
  trackingRef: string;
  status: string;
  notes: string;
  isLive: boolean;
}

export function DeliveryManager({
  shipments,
}: {
  shipments: DeliveryOrderRow[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(
    shipments.find((s) => s.isLive)?.id ?? ""
  );
  const [courierName, setCourierName] = useState("GIG Logistics");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [fulfilmentStatus, setFulfilmentStatus] = useState<
    "PROCESSING" | "READY_TO_SHIP" | "SHIPPED" | "DELIVERED"
  >("READY_TO_SHIP");
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const liveOrders = shipments.filter((s) => s.isLive);

  const openForOrder = (row?: DeliveryOrderRow) => {
    setFeedback(null);
    if (row && row.isLive) {
      setSelectedOrderId(row.id);
      setCourierName(row.courierName !== "STANDARD" ? row.courierName : "GIG Logistics");
      setTrackingNumber(row.trackingRef === "—" ? "" : row.trackingRef);
      const validStatus = ["PROCESSING", "READY_TO_SHIP", "SHIPPED", "DELIVERED"].includes(
        row.status
      )
        ? (row.status as "PROCESSING" | "READY_TO_SHIP" | "SHIPPED" | "DELIVERED")
        : "READY_TO_SHIP";
      setFulfilmentStatus(validStatus);
    } else if (liveOrders.length > 0) {
      setSelectedOrderId(liveOrders[0].id);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) {
      setFeedback({
        type: "error",
        message: "No live database order selected.",
      });
      return;
    }
    setIsSaving(true);
    setFeedback(null);

    const res = await assignDeliveryDispatch({
      orderId: selectedOrderId,
      courierName,
      trackingNumber,
      fulfilmentStatus,
      notes,
    });

    if (res.success) {
      setFeedback({
        type: "success",
        message: "Courier dispatch updated.",
      });
      setModalOpen(false);
    } else {
      setFeedback({
        type: "error",
        message: res.error ?? "Failed to update dispatch.",
      });
    }
    setIsSaving(false);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Operations & Fulfillment
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Manual Delivery Management
          </h1>
          <p className="text-xs text-muted-grey">
            Assign local and nationwide couriers, record tracking references, and update dispatch progress.
          </p>
        </div>

        <Button
          size="sm"
          className="gap-1.5 self-start sm:self-auto shadow-xs"
          onClick={() => openForOrder()}
          disabled={liveOrders.length === 0}
        >
          <Plus className="h-3.5 w-3.5" />
          Assign Courier Dispatch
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

      {/* Active Shipments Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40 flex items-center justify-between">
          <h2 className="text-sm font-bold text-charcoal font-heading">
            Live Shipment Records
          </h2>
          <span className="text-xs text-muted-grey">
            {shipments.length} dispatches
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Order #</th>
                <th className="py-3.5 px-4 font-semibold">Recipient & Destination</th>
                <th className="py-3.5 px-4 font-semibold">Courier Assigned</th>
                <th className="py-3.5 px-4 font-semibold">Tracking Ref</th>
                <th className="py-3.5 px-4 font-semibold text-center">Stage</th>
                <th className="py-3.5 px-6 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {shipments.map((s) => (
                <tr key={s.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-bold text-forest">
                    <Link href={`/admin/orders/${s.id}`} className="hover:underline">
                      {s.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-charcoal">{s.customer}</p>
                    <p className="text-[10px] text-muted-grey truncate max-w-xs">
                      {s.destination}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-charcoal">{s.courierName}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-charcoal">
                    {s.trackingRef}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        s.status === "DELIVERED"
                          ? "bg-emerald-100 text-emerald-800"
                          : s.status === "SHIPPED" || s.status === "IN_TRANSIT"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-sage text-deep-forest"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    {s.isLive ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-[11px]"
                        onClick={() => openForOrder(s)}
                      >
                        Update
                      </Button>
                    ) : (
                      <span className="text-[11px] text-muted-grey">Sample</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Courier Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-light-border bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-light-border pb-3">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-forest" />
                <h3 className="text-base font-bold text-charcoal font-heading">
                  Assign Courier Dispatch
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
                  Order
                </label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                  required
                >
                  {liveOrders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.orderNumber} — {o.customer} ({o.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Courier / Dispatch Partner
                </label>
                <Input
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="e.g. GIG Logistics Lagos"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Tracking Reference
                </label>
                <Input
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. GIG-LOS-9921"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Fulfilment Stage
                </label>
                <select
                  value={fulfilmentStatus}
                  onChange={(e) =>
                    setFulfilmentStatus(
                      e.target.value as
                        | "PROCESSING"
                        | "READY_TO_SHIP"
                        | "SHIPPED"
                        | "DELIVERED"
                    )
                  }
                  className="flex h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                >
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="READY_TO_SHIP">READY_TO_SHIP</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Dispatch Notes
                </label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional rider or gate instructions"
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
                  {isSaving ? "Saving..." : "Save Dispatch"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
