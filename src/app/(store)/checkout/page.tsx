"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart/CartContext";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createOrder } from "@/services/order.service";
import { validateCoupon } from "@/services/promotion.service";
import { ShieldCheck, Truck, ArrowLeft, CheckCircle2, Tag, X } from "lucide-react";

const NIGERIAN_STATES = [
  "Lagos",
  "Abuja (FCT)",
  "Ogun",
  "Oyo",
  "Rivers",
  "Edo",
  "Delta",
  "Enugu",
  "Kaduna",
  "Kano",
  "Other Nigerian States",
];

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [selectedState, setSelectedState] = useState("Lagos");
  const [paymentGateway, setPaymentGateway] = useState<"PAYSTACK" | "OPAY">(
    "PAYSTACK"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState<{
    orderNumber: string;
    paymentReference: string;
    paymentAuthUrl?: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Controlled form fields
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [city, setCity] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmountKobo: number;
  } | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  // Delivery calculation based on state (Decision 2)
  const isLagos = selectedState === "Lagos";
  const baseDelivery = isLagos ? 250000 : 450000; // ₦2,500 vs ₦4,500
  const freeThreshold = 3500000; // ₦35,000
  const deliveryFee = subtotal >= freeThreshold ? 0 : baseDelivery;
  const discountAmount = appliedCoupon?.discountAmountKobo ?? 0;
  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyCoupon = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setIsApplyingCoupon(true);
    setCouponFeedback(null);

    try {
      const res = await validateCoupon(couponCode, subtotal);
      if (res.valid && res.discountAmountKobo) {
        setAppliedCoupon({
          code: res.code!,
          discountAmountKobo: res.discountAmountKobo,
        });
        setCouponFeedback({ success: true, message: res.message! });
      } else {
        setCouponFeedback({
          success: false,
          message: res.message || "Invalid coupon code.",
        });
      }
    } catch {
      setCouponFeedback({
        success: false,
        message: "Failed to validate coupon code.",
      });
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = await createOrder({
        customerName,
        customerEmail,
        customerPhone,
        streetAddress,
        city,
        state: selectedState,
        deliveryFee,
        subtotal,
        discountAmount,
        couponCode: appliedCoupon?.code,
        totalAmount: finalTotal,
        paymentGateway,
        customerNotes: customerNotes || undefined,
        items: items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          sku: item.sku ?? item.productId,
          imageUrl: item.imageUrl ?? null,
          unitPrice: item.price,
          quantity: item.quantity,
        })),
      });

      if (!result.success || !result.orderNumber) {
        setSubmitError(result.error ?? "Failed to place your order. Please try again.");
        setIsSubmitting(false);
        return;
      }

      clearCart();
      setOrderComplete({
        orderNumber: result.orderNumber,
        paymentReference: result.paymentReference!,
        paymentAuthUrl: result.paymentAuthUrl,
      });
    } catch {
      setSubmitError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-forest mb-5">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-charcoal font-heading">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          Thank you for choosing Kemcare Natural. Your order reference is:
        </p>
        <p className="mt-2 inline-block rounded-lg bg-sage/60 px-4 py-1.5 font-mono text-sm font-bold text-forest">
          {orderComplete.orderNumber}
        </p>
        <p className="mt-4 text-xs text-charcoal/60 leading-relaxed max-w-md mx-auto">
          We have queued your confirmation email with full delivery tracking
          instructions. Our herbal apothecary team will begin preparing your
          fresh botanical package immediately.
        </p>
        {orderComplete.paymentAuthUrl && (
          <div className="mt-6">
            <a
              href={orderComplete.paymentAuthUrl}
              className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-deep-forest transition-colors shadow-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              Complete Secure Payment with Paystack
            </a>
            <p className="mt-2 text-xs text-charcoal/50">
              Reference: {orderComplete.paymentReference}
            </p>
          </div>
        )}
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/shop">
            <Button size="lg">Continue Shopping</Button>
          </Link>
          <Link href="/account">
            <Button variant="outline" size="lg">
              View in Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold font-heading text-charcoal">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-charcoal/65">
          Please add items to your cart before proceeding to checkout.
        </p>
        <Link href="/shop" className="mt-6 inline-block">
          <Button>Return to Shop</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/cart"
          className="text-xs font-medium text-charcoal/60 hover:text-forest flex items-center gap-1.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Cart
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-charcoal font-heading">
          Checkout
        </h1>
        <p className="text-xs text-charcoal/60">
          Guest checkout is enabled. Complete your details below.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {submitError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Checkout Steps */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Customer Details */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-charcoal font-heading border-b border-black/8 pb-3">
                1. Contact Information
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Full Name
                  </label>
                  <Input
                    required
                    placeholder="Amaka Adeleke"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Email Address (for order receipts)
                  </label>
                  <Input
                    required
                    type="email"
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Phone Number (for courier contact)
                  </label>
                  <Input
                    required
                    type="tel"
                    placeholder="+234 800 000 0000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Details */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-charcoal font-heading border-b border-black/8 pb-3">
                2. Delivery Destination
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    State
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="flex h-11 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                  >
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    City / Town
                  </label>
                  <Input
                    required
                    placeholder="e.g. Lekki, Ikeja, Garki"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Street Address & Landmark
                  </label>
                  <Input
                    required
                    placeholder="House number, Street name, closest landmark"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Delivery Instructions (Optional)
                  </label>
                  <Input
                    placeholder="e.g. Call upon arrival at security gate"
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Payment Gateway */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-charcoal font-heading border-b border-black/8 pb-3">
                3. Secure Payment Method
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-all ${
                    paymentGateway === "PAYSTACK"
                      ? "border-forest bg-sage/40"
                      : "border-black/15 bg-white hover:border-black/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="gateway"
                      value="PAYSTACK"
                      checked={paymentGateway === "PAYSTACK"}
                      onChange={() => setPaymentGateway("PAYSTACK")}
                      className="text-forest focus:ring-forest"
                    />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">
                        Paystack
                      </p>
                      <p className="text-xs text-charcoal/60">
                        Cards, Bank Transfer, USSD
                      </p>
                    </div>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-all ${
                    paymentGateway === "OPAY"
                      ? "border-forest bg-sage/40"
                      : "border-black/15 bg-white hover:border-black/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="gateway"
                      value="OPAY"
                      checked={paymentGateway === "OPAY"}
                      onChange={() => setPaymentGateway("OPAY")}
                      className="text-forest focus:ring-forest"
                    />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">
                        OPay Gateway
                      </p>
                      <p className="text-xs text-charcoal/60">
                        OPay Wallet, Transfer, QR
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-black/10 bg-white p-6 shadow-xs space-y-6">
              <h2 className="text-lg font-bold text-charcoal font-heading border-b border-black/10 pb-4">
                Order Summary
              </h2>

              <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId || "base"}`}
                    className="flex justify-between items-center text-xs"
                  >
                    <span className="text-charcoal truncate max-w-[200px]">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold text-charcoal">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon / Promo Code Field */}
              <div className="border-t border-black/10 pt-4 space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
                    <Input
                      placeholder="Promo Code (e.g. WELLNESS10)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="pl-8 text-xs font-mono uppercase"
                      disabled={!!appliedCoupon || isApplyingCoupon}
                    />
                  </div>
                  {appliedCoupon ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveCoupon}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleApplyCoupon}
                      disabled={isApplyingCoupon || !couponCode.trim()}
                      className="text-xs"
                    >
                      {isApplyingCoupon ? "..." : "Apply"}
                    </Button>
                  )}
                </div>

                {couponFeedback && (
                  <p
                    className={`text-[11px] font-medium ${
                      couponFeedback.success ? "text-forest" : "text-red-600"
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}
              </div>

              <div className="space-y-3 border-t border-black/10 pt-4 text-xs text-charcoal/75">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-charcoal">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-forest font-semibold">
                    <span className="flex items-center gap-1">
                      <Tag className="h-3 w-3" />
                      Discount ({appliedCoupon?.code})
                    </span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-forest" />
                    Delivery ({selectedState})
                  </span>
                  <span className="font-semibold text-charcoal">
                    {deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}
                  </span>
                </div>
              </div>

              <div className="border-t border-black/10 pt-4 flex justify-between items-baseline">
                <span className="text-base font-bold text-charcoal">
                  Total Due
                </span>
                <span className="text-2xl font-bold text-charcoal font-heading">
                  {formatPrice(finalTotal)}
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting
                  ? "Initializing Secure Payment..."
                  : `Pay with ${paymentGateway === "PAYSTACK" ? "Paystack" : "OPay"}`}
              </Button>

              <div className="flex items-center gap-2 rounded-lg bg-sage/30 p-3 text-[11px] text-deep-green">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>
                  Payments verified server-side. Transaction references are idempotent and protected.
                </span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
