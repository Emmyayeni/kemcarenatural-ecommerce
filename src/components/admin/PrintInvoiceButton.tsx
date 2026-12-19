"use client";

import { useState } from "react";
import { Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

interface InvoiceOrder {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  placedAt: Date | string;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: string;
  shippingAddress: Record<string, string> | null;
  items?: Array<{
    id: string;
    productNameSnapshot: string;
    skuSnapshot: string;
    imageUrlSnapshot?: string | null;
    unitPriceSnapshot: number;
    quantity: number;
    lineTotal: number;
  }>;
}

export function PrintInvoiceButton({ order }: { order: InvoiceOrder }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1.5 shadow-2xs"
      >
        <Printer className="h-3.5 w-3.5" />
        Print Receipt / Invoice
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs print:static print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto print:shadow-none print:max-h-none">
            {/* Modal Controls (hidden on print) */}
            <div className="flex items-center justify-between border-b border-light-border pb-4 print:hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-grey">
                Tax & Dispatch Invoice Preview
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => window.print()}
                  className="gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </Button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-muted-grey hover:bg-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Header */}
            <div className="flex items-start justify-between border-b border-light-border pb-6">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-badge-christmas.jpg"
                  alt="Kemcare Natural"
                  className="h-12 w-12 object-cover"
                />
              </div>
              <div className="text-right text-xs">
                <p className="text-lg font-bold font-heading text-charcoal">
                  INVOICE
                </p>
                <p className="font-mono font-bold text-forest mt-0.5">
                  {order.orderNumber}
                </p>
                <p className="text-muted-grey mt-1">
                  Date:{" "}
                  {new Date(order.placedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            {/* Billing & Dispatch Parties */}
            <div className="grid grid-cols-2 gap-6 text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-muted-grey text-[10px]">
                  Issued By
                </p>
                <p className="font-bold text-charcoal mt-1">Kemcare Natural Ltd.</p>
                <p className="text-charcoal/80">Lagos Botanical Apothecary</p>
                <p className="text-charcoal/80">Lagos, Nigeria</p>
                <p className="text-muted-grey">kemcareproduct@gmail.com</p>
                <p className="text-muted-grey">07061111071</p>
              </div>

              <div>
                <p className="font-bold uppercase tracking-wider text-muted-grey text-[10px]">
                  Billed & Shipped To
                </p>
                <p className="font-bold text-charcoal mt-1">{order.customerName}</p>
                <p className="text-charcoal/80">
                  {order.shippingAddress?.street || ""}
                </p>
                <p className="text-charcoal/80">
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}
                </p>
                <p className="text-muted-grey">{order.customerPhone}</p>
              </div>
            </div>

            {/* Line Items */}
            <table className="w-full text-left text-xs border-t border-b border-light-border">
              <thead className="border-b border-light-border text-muted-grey bg-cream/30">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Item</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Qty</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Unit Price</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border">
                {order.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-charcoal">
                        {item.productNameSnapshot}
                      </p>
                      <p className="font-mono text-[10px] text-muted-grey">
                        {item.skuSnapshot}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-center">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-right">
                      {formatPrice(item.unitPriceSnapshot)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold">
                      {formatPrice(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-64 space-y-2 text-xs">
                <div className="flex justify-between text-charcoal/80">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-charcoal/80">
                  <span>Delivery</span>
                  <span>
                    {order.deliveryFee === 0
                      ? "FREE"
                      : formatPrice(order.deliveryFee)}
                  </span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatPrice(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-light-border pt-2 font-bold text-sm text-charcoal">
                  <span>Total ({order.paymentStatus})</span>
                  <span className="font-mono text-forest">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-light-border pt-4 text-center text-[11px] text-muted-grey">
              Thank you for choosing pure Nigerian botanical wellness.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
