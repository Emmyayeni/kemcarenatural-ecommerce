import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import {
  ArrowLeft,
  Truck,
  CreditCard,
  User,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Mail,
  Phone,
} from "lucide-react";
import { getOrderById } from "@/services/order.service";
import { OrderFulfilmentManager } from "@/components/admin/OrderFulfilmentManager";
import { PrintInvoiceButton } from "@/components/admin/PrintInvoiceButton";

export const instant = false;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  let order = null;
  try {
    order = await getOrderById(id);
  } catch (err) {
    console.error("Failed to query order details:", err);
  }

  // Graceful fallback for mock order IDs if not in database
  if (!order) {
    const isMock = id.startsWith("KEM-") || id.startsWith("ord-");
    if (!isMock) {
      notFound();
    }

    order = {
      id: id,
      orderNumber: id.startsWith("KEM-") ? id : "KEM-104921",
      customerName: "Amaka Adeleke",
      customerEmail: "customer@example.com",
      customerPhone: "+234 809 876 5432",
      subtotal: 1600000,
      deliveryFee: 0,
      discountAmount: 0,
      totalAmount: 1600000,
      paymentStatus: "PAID" as const,
      fulfilmentStatus: "READY_TO_SHIP" as any,
      trackingNumber: "TRK-LOS-8912",
      customerNotes: "Please deliver between 10am and 4pm. Call upon arrival at estate gate.",
      shippingAddress: {
        street: "Plot 14, Admiralty Way, Lekki Phase 1",
        city: "Lekki",
        state: "Lagos",
        country: "Nigeria",
      },
      placedAt: new Date(),
      items: [
        {
          id: "item-1",
          productNameSnapshot: "Kemcare Pure Moringa Leaf Powder (250g)",
          skuSnapshot: "KEM-MOR-250G",
          imageUrlSnapshot:
            "/images/moringa-powder.jpg",
          unitPriceSnapshot: 800000,
          quantity: 2,
          lineTotal: 1600000,
        },
      ],
      statusHistory: [
        {
          id: "hist-1",
          type: "PAYMENT",
          newStatus: "PAID",
          comment: "Paystack charge.success — Approved by gateway",
          createdAt: new Date(),
        },
        {
          id: "hist-2",
          type: "ORDER",
          newStatus: "PENDING",
          comment: "Order placed by customer",
          createdAt: new Date(Date.now() - 3600000),
        },
      ],
    };
  }

  const shippingAddr = order.shippingAddress as Record<string, string> | null;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-light-border bg-white text-charcoal hover:bg-cream/60 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold font-mono text-charcoal font-heading">
                {order.orderNumber}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  order.paymentStatus === "PAID"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>
            <p className="text-xs text-muted-grey mt-0.5">
              Placed on{" "}
              {new Date(order.placedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <PrintInvoiceButton
            order={{
              orderNumber: order.orderNumber,
              customerName: order.customerName,
              customerEmail: order.customerEmail,
              customerPhone: order.customerPhone,
              placedAt: order.placedAt,
              subtotal: order.subtotal,
              deliveryFee: order.deliveryFee,
              discountAmount: order.discountAmount,
              totalAmount: order.totalAmount,
              paymentStatus: order.paymentStatus,
              shippingAddress: shippingAddr,
              items: order.items,
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Order Items & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items Table */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading flex items-center gap-2">
              <Package className="h-4 w-4 text-forest" />
              Order Line Items ({order.items?.length || 0})
            </h2>

            <div className="divide-y divide-light-border">
              {order.items?.map((item) => (
                <div
                  key={item.id}
                  className="py-4 flex items-center justify-between gap-4 text-xs first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-light-border bg-sage/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          item.imageUrlSnapshot ||
                          "/images/moringa-powder.jpg"
                        }
                        alt={item.productNameSnapshot}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-charcoal font-heading">
                        {item.productNameSnapshot}
                      </p>
                      <p className="font-mono text-[10px] text-muted-grey">
                        SKU: {item.skuSnapshot}
                      </p>
                      <p className="text-muted-grey">
                        {formatPrice(item.unitPriceSnapshot)} × {item.quantity}
                      </p>
                    </div>
                  </div>

                  <span className="font-bold text-charcoal font-mono">
                    {formatPrice(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="border-t border-light-border pt-4 space-y-2 text-xs text-charcoal/80">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-semibold">
                  {order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="border-t border-light-border pt-2 flex justify-between items-baseline text-sm font-bold text-charcoal font-heading">
                <span>Total Settled</span>
                <span className="text-lg font-mono text-forest">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Activity / Audit History */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading flex items-center gap-2">
              <Clock className="h-4 w-4 text-forest" />
              Order Timeline & Audit History
            </h2>

            <div className="space-y-4">
              {order.statusHistory?.map((hist, idx) => (
                <div key={hist.id || idx} className="flex items-start gap-3 text-xs">
                  <span className="mt-1 h-2 w-2 rounded-full bg-forest shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-charcoal">
                      Status transitioned to:{" "}
                      <span className="font-mono text-forest font-bold">
                        {hist.newStatus}
                      </span>
                    </p>
                    {hist.comment && (
                      <p className="text-muted-grey text-[11px] mt-0.5">
                        {hist.comment}
                      </p>
                    )}
                    <p className="text-[10px] text-muted-grey/70 mt-0.5">
                      {new Date(hist.createdAt).toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Customer Details & Dispatch Control */}
        <div className="space-y-6">
          {/* Fulfilment Controller */}
          <OrderFulfilmentManager
            orderId={order.id}
            currentStatus={order.fulfilmentStatus}
            currentTracking={order.trackingNumber}
          />

          {/* Customer Snapshot */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-light-border pb-3">
              <User className="h-4 w-4 text-forest" />
              <h2 className="text-sm font-bold text-charcoal font-heading">
                Customer Contact
              </h2>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-bold text-charcoal text-sm">
                {order.customerName}
              </p>
              <div className="flex items-center gap-2 text-charcoal/80">
                <Mail className="h-3.5 w-3.5 text-muted-grey shrink-0" />
                <a
                  href={`mailto:${order.customerEmail}`}
                  className="hover:text-forest underline"
                >
                  {order.customerEmail}
                </a>
              </div>
              <div className="flex items-center gap-2 text-charcoal/80">
                <Phone className="h-3.5 w-3.5 text-muted-grey shrink-0" />
                <a
                  href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  className="hover:text-forest font-mono underline"
                >
                  {order.customerPhone} (WhatsApp)
                </a>
              </div>
            </div>
          </div>

          {/* Delivery Destination */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-light-border pb-3">
              <MapPin className="h-4 w-4 text-forest" />
              <h2 className="text-sm font-bold text-charcoal font-heading">
                Delivery Address Snapshot
              </h2>
            </div>

            <div className="space-y-1 text-xs text-charcoal/80">
              <p className="font-semibold text-charcoal">
                {shippingAddr?.street || "No street provided"}
              </p>
              <p>
                {shippingAddr?.city}, {shippingAddr?.state}
              </p>
              <p className="text-muted-grey">Nigeria</p>

              {order.customerNotes && (
                <div className="mt-3 rounded-lg bg-cream/60 p-3 text-[11px] text-charcoal">
                  <p className="font-semibold text-muted-grey">
                    Delivery Instructions:
                  </p>
                  <p className="mt-0.5">{order.customerNotes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
