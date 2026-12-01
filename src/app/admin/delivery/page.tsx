import { requireAdmin } from "@/lib/permissions";
import { getAdminOrders } from "@/services/order.service";
import { getStoreSettings } from "@/services/settings.service";
import {
  DeliveryManager,
  type DeliveryOrderRow,
} from "@/components/admin/DeliveryManager";

export const instant = false;

const sampleShipments: DeliveryOrderRow[] = [
  {
    id: "ord-1",
    orderNumber: "KEM-104921",
    customer: "Amaka Adeleke",
    destination: "14 Admiralty Way, Lekki Phase 1, Lagos",
    courierName: "GIG Logistics Lagos",
    trackingRef: "GIG-LOS-9921",
    status: "READY_TO_SHIP",
    notes: "Security gate call required upon arrival",
    isLive: false,
  },
  {
    id: "ord-2",
    orderNumber: "KEM-104920",
    customer: "Babatunde Fashola",
    destination: "7 Isaac John Street, Ikeja GRA, Lagos",
    courierName: "Speedaf Express",
    trackingRef: "SPD-NG-8890",
    status: "SHIPPED",
    notes: "Left Ikeja dispatch hub 10:30 AM",
    isLive: false,
  },
  {
    id: "ord-4",
    orderNumber: "KEM-104918",
    customer: "Ibrahim Shehu",
    destination: "Nassarawa GRA, Kano",
    courierName: "DHL Express Nigeria",
    trackingRef: "DHL-991204123",
    status: "DELIVERED",
    notes: "Signed by recipient",
    isLive: false,
  },
];

export default async function AdminDeliveryPage() {
  await requireAdmin();

  const [settings, liveOrdersRaw] = await Promise.all([
    getStoreSettings(),
    getAdminOrders({ limit: 50 }).catch(() => []),
  ]);

  const liveShipments: DeliveryOrderRow[] = (liveOrdersRaw ?? []).map((o) => {
    const addr = o.shippingAddress as Record<string, string> | null;
    const destination = addr
      ? [addr.street, addr.city, addr.state].filter(Boolean).join(", ")
      : "Nigeria";
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      customer: o.customerName,
      destination,
      courierName: o.deliveryMethod || "STANDARD",
      trackingRef: o.trackingNumber || "—",
      status: o.fulfilmentStatus,
      notes: o.customerNotes || "",
      isLive: true,
    };
  });

  const displayShipments =
    liveShipments.length > 0 ? liveShipments : sampleShipments;

  return (
    <div className="space-y-8">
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
          <p className="text-2xl font-bold text-forest font-heading">
            ₦{settings.lagosDeliveryFeeNaira.toLocaleString()}
          </p>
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
          <p className="text-2xl font-bold text-forest font-heading">
            ₦{settings.nationwideDeliveryFeeNaira.toLocaleString()}
          </p>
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
          <p className="text-2xl font-bold text-forest font-heading">
            ₦{settings.freeDeliveryThresholdNaira.toLocaleString()}
          </p>
          <p className="text-[11px] text-muted-grey">
            Complimentary shipping nationwide
          </p>
        </div>
      </div>

      <DeliveryManager shipments={displayShipments} />
    </div>
  );
}
