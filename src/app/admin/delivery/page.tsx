import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { Truck, Plus, CheckCircle2, Clock, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const shipments = [
  {
    orderNumber: "KEM-104921",
    customer: "Amaka Adeleke",
    destination: "14 Admiralty Way, Lekki Phase 1, Lagos",
    courierName: "GIG Logistics Lagos",
    courierPhone: "+234 813 000 1122",
    trackingRef: "GIG-LOS-9921",
    status: "READY_FOR_DISPATCH",
    notes: "Security gate call required upon arrival",
  },
  {
    orderNumber: "KEM-104920",
    customer: "Babatunde Fashola",
    destination: "7 Isaac John Street, Ikeja GRA, Lagos",
    courierName: "Speedaf Express",
    courierPhone: "+234 802 111 3344",
    trackingRef: "SPD-NG-8890",
    status: "IN_TRANSIT",
    notes: "Left Ikeja dispatch hub 10:30 AM",
  },
  {
    orderNumber: "KEM-104918",
    customer: "Ibrahim Shehu",
    destination: "Nassarawa GRA, Kano",
    courierName: "DHL Express Nigeria",
    courierPhone: "+234 800 225 5345",
    trackingRef: "DHL-991204123",
    status: "DELIVERED",
    notes: "Signed by recipient",
  },
];

export default async function AdminDeliveryPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Operations & Fulfillment
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Manual Delivery Management
          </h1>
          <p className="text-xs text-muted-grey">
            Assign local and nationwide couriers, enter phone numbers, record tracking references, and update progress.
          </p>
        </div>

        <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
          <Plus className="h-3.5 w-3.5" />
          Assign Courier Dispatch
        </Button>
      </div>

      {/* Nigerian Delivery Rates & Zone Settings Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal font-heading">
              Zone 1: Lagos Metro
            </span>
            <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
              Active
            </span>
          </div>
          <p className="text-2xl font-bold text-forest font-heading">₦2,500</p>
          <p className="text-[11px] text-muted-grey">
            Doorstep courier (1–2 business days)
          </p>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal font-heading">
              Zone 2: Nationwide (36 States)
            </span>
            <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
              Active
            </span>
          </div>
          <p className="text-2xl font-bold text-forest font-heading">₦4,500</p>
          <p className="text-[11px] text-muted-grey">
            Interstate express courier (3–5 business days)
          </p>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal font-heading">
              Free Delivery Threshold
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              Enabled
            </span>
          </div>
          <p className="text-2xl font-bold text-forest font-heading">₦35,000</p>
          <p className="text-[11px] text-muted-grey">
            Complimentary shipping nationwide
          </p>
        </div>
      </div>

      {/* Active Shipments Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40 flex items-center justify-between">
          <h2 className="text-sm font-bold text-charcoal font-heading">
            Live Shipment Records
          </h2>
          <span className="text-xs text-muted-grey">
            {shipments.length} assigned dispatches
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
                <th className="py-3.5 px-6 font-semibold">Internal Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {shipments.map((s) => (
                <tr key={s.orderNumber} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-bold text-forest">
                    {s.orderNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-charcoal">{s.customer}</p>
                    <p className="text-[10px] text-muted-grey truncate max-w-xs">
                      {s.destination}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-charcoal">{s.courierName}</p>
                    <p className="text-[10px] text-muted-grey">{s.courierPhone}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-charcoal">
                    {s.trackingRef}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        s.status === "DELIVERED"
                          ? "bg-emerald-100 text-emerald-800"
                          : s.status === "IN_TRANSIT"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-sage text-deep-forest"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-muted-grey max-w-xs truncate">
                    {s.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
