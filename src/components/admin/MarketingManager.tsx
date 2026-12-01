"use client";

import { useState } from "react";
import { Plus, Tag, Users, Mail, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCouponAdmin } from "@/services/promotion.service";
import { formatPrice } from "@/lib/utils";

interface CouponItem {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  minimumOrderAmount: number;
  usageCount: number;
  isActive: boolean;
  description?: string | null;
}

interface SubscriberItem {
  id: string;
  email: string;
  status: string;
  source: string;
  subscribedAt: Date;
}

export function MarketingManager({
  initialCoupons,
  initialSubscribers,
}: {
  initialCoupons: CouponItem[];
  initialSubscribers: SubscriberItem[];
}) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [subscribers] = useState(initialSubscribers);
  const [showModal, setShowModal] = useState(false);

  // New coupon form state
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED_AMOUNT">("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("10");
  const [minSpendNaira, setMinSpendNaira] = useState("15000");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setError("Coupon code is required.");
      return;
    }

    const val = parseFloat(discountValue);
    if (isNaN(val) || val <= 0) {
      setError("Please enter a valid discount value.");
      return;
    }

    const minSpendKobo = Math.round(parseFloat(minSpendNaira || "0") * 100);

    // If percentage, discountValue is number like 10 (10%). If fixed, it's Kobo (e.g. 200000 = ₦2,000)
    const finalDiscountValue =
      discountType === "PERCENTAGE" ? Math.round(val) : Math.round(val * 100);

    setIsSubmitting(true);

    try {
      const res = await createCouponAdmin({
        code: cleanCode,
        discountType,
        discountValue: finalDiscountValue,
        minimumOrderAmount: minSpendKobo,
        description: description.trim() || undefined,
      });

      if (!res.success) {
        setError(res.error || "Failed to create coupon.");
        setIsSubmitting(false);
        return;
      }

      setCoupons([
        {
          id: `new-${Date.now()}`,
          code: cleanCode,
          discountType,
          discountValue: finalDiscountValue,
          minimumOrderAmount: minSpendKobo,
          usageCount: 0,
          isActive: true,
          description,
        },
        ...coupons,
      ]);

      setCode("");
      setShowModal(false);
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Growth & Campaigns
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Promotions & Audience Engagement
          </h1>
          <p className="text-xs text-muted-grey">
            Manage checkout coupon codes, promotional discounts, and verified subscriber audiences.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setShowModal(true)}
          className="gap-1.5 self-start sm:self-auto shadow-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Coupon
        </Button>
      </div>

      {/* Coupons Section */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-forest" />
            <h2 className="text-sm font-bold text-charcoal font-heading">
              Active Coupon Codes ({coupons.length})
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border text-muted-grey bg-cream/20">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Coupon Code</th>
                <th className="py-3.5 px-4 font-semibold">Discount</th>
                <th className="py-3.5 px-4 font-semibold">Minimum Spend</th>
                <th className="py-3.5 px-4 font-semibold text-center">Total Redemptions</th>
                <th className="py-3.5 px-6 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {coupons.map((c) => (
                <tr key={c.code} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6">
                    <span className="font-mono font-bold text-forest text-sm bg-sage/60 px-2.5 py-1 rounded-md">
                      {c.code}
                    </span>
                    {c.description && (
                      <p className="text-[11px] text-muted-grey mt-1">
                        {c.description}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-charcoal">
                    {c.discountType === "PERCENTAGE"
                      ? `${c.discountValue}% Off`
                      : `${formatPrice(c.discountValue)} Off`}
                  </td>
                  <td className="py-3.5 px-4 text-muted-grey">
                    {c.minimumOrderAmount > 0
                      ? formatPrice(c.minimumOrderAmount)
                      : "No minimum"}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-charcoal">
                    {c.usageCount}
                  </td>
                  <td className="py-3.5 px-6 text-center">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {c.isActive ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Newsletter Subscribers Section */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-forest" />
            <h2 className="text-sm font-bold text-charcoal font-heading">
              Verified Newsletter Subscribers ({subscribers.length})
            </h2>
          </div>
          <span className="text-xs text-muted-grey">Apothecary Journal Opt-Ins</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border text-muted-grey bg-cream/20">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Subscriber Email</th>
                <th className="py-3.5 px-4 font-semibold">Acquisition Source</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Subscribed Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {subscribers.map((sub) => (
                <tr key={sub.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3 px-6 font-semibold text-charcoal">
                    {sub.email}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-muted-grey">
                    {sub.source}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {sub.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-right text-muted-grey">
                    {new Date(sub.subscribedAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Coupon Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-light-border pb-3">
              <h2 className="text-lg font-bold text-charcoal font-heading">
                New Promotion Code
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-muted-grey hover:bg-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Coupon Code <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="e.g. FLASH25"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="font-mono uppercase text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Discount Type
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as "PERCENTAGE" | "FIXED_AMOUNT")
                    }
                    className="flex h-10 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED_AMOUNT">Fixed Naira (₦)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Discount Value {discountType === "PERCENTAGE" ? "(%)" : "(₦)"}
                  </label>
                  <Input
                    required
                    type="number"
                    min="1"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Minimum Order Spend (₦)
                </label>
                <Input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="15000"
                  value={minSpendNaira}
                  onChange={(e) => setMinSpendNaira(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Description (Optional)
                </label>
                <Input
                  placeholder="e.g. 25% off herbal extracts for seasonal harvest"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-light-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  {isSubmitting ? "Creating..." : "Save Coupon"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
