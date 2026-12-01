"use client";

import { useState } from "react";
import { Store, Truck, CreditCard, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveStoreSettings, type StoreSettingsData } from "@/services/settings.service";

export function SettingsForm({ initial }: { initial: StoreSettingsData }) {
  const [brandName, setBrandName] = useState(initial.brandName);
  const [supportEmail, setSupportEmail] = useState(initial.supportEmail);
  const [supportPhone, setSupportPhone] = useState(initial.supportPhone);
  const [lagosFee, setLagosFee] = useState(String(initial.lagosDeliveryFeeNaira));
  const [nationwideFee, setNationwideFee] = useState(
    String(initial.nationwideDeliveryFeeNaira)
  );
  const [freeThreshold, setFreeThreshold] = useState(
    String(initial.freeDeliveryThresholdNaira)
  );

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const res = await saveStoreSettings({
      brandName,
      supportEmail,
      supportPhone,
      lagosDeliveryFeeNaira: Number(lagosFee) || 0,
      nationwideDeliveryFeeNaira: Number(nationwideFee) || 0,
      freeDeliveryThresholdNaira: Number(freeThreshold) || 0,
    });

    if (res.success) {
      setFeedback({
        type: "success",
        message: "Store settings saved to database.",
      });
    } else {
      setFeedback({
        type: "error",
        message: res.error ?? "Failed to save settings.",
      });
    }
    setIsSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      {/* Store Profile */}
      <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b border-light-border pb-3">
          <Store className="h-4 w-4 text-forest" />
          <h2 className="text-base font-bold font-heading text-charcoal">
            Brand Profile
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Brand Name
            </label>
            <Input
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Support Email
            </label>
            <Input
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              type="email"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Support Phone / WhatsApp
            </label>
            <Input
              value={supportPhone}
              onChange={(e) => setSupportPhone(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Store Currency
            </label>
            <Input defaultValue="NGN (Nigerian Naira - ₦)" disabled />
          </div>
        </div>
      </div>

      {/* Delivery Rates */}
      <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b border-light-border pb-3">
          <Truck className="h-4 w-4 text-forest" />
          <h2 className="text-base font-bold font-heading text-charcoal">
            Regional Delivery Rates
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Lagos Delivery Fee (₦)
            </label>
            <Input
              value={lagosFee}
              onChange={(e) => setLagosFee(e.target.value)}
              type="number"
              min={0}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Nationwide Fee (₦)
            </label>
            <Input
              value={nationwideFee}
              onChange={(e) => setNationwideFee(e.target.value)}
              type="number"
              min={0}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Free Delivery Above (₦)
            </label>
            <Input
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(e.target.value)}
              type="number"
              min={0}
              required
            />
          </div>
        </div>
      </div>

      {/* Payment Gateways Status */}
      <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b border-light-border pb-3">
          <CreditCard className="h-4 w-4 text-forest" />
          <h2 className="text-base font-bold font-heading text-charcoal">
            Payment Integrations
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-light-border bg-cream/40 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal">Paystack</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Ready
              </span>
            </div>
            <p className="text-[11px] text-muted-grey">
              API credentials loaded securely from server environment.
            </p>
          </div>

          <div className="rounded-xl border border-light-border bg-cream/40 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal">OPay</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Ready
              </span>
            </div>
            <p className="text-[11px] text-muted-grey">
              Merchant endpoint configured for instant wallet transfers.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <Button type="submit" size="lg" className="gap-2 shadow-xs" disabled={isSaving}>
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Store Settings"}
        </Button>
      </div>
    </form>
  );
}
