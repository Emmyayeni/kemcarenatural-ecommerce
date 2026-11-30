import { requireAdmin } from "@/lib/permissions";
import { Settings, Shield, Store, Truck, CreditCard, Mail, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdmin();

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-light-border pb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          System Configuration
        </span>
        <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
          Store & Operational Settings
        </h1>
        <p className="text-xs text-muted-grey">
          Configure delivery rates, business contact info, and payment parameters.
        </p>
      </div>

      <div className="space-y-6">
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
              <Input defaultValue="Kemcare Natural" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Support Email
              </label>
              <Input defaultValue="wellness@kemcarenatural.com" type="email" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Support Phone / WhatsApp
              </label>
              <Input defaultValue="+234 800 KEMCARE" />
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
              <Input defaultValue="2500" type="number" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Nationwide Fee (₦)
              </label>
              <Input defaultValue="4500" type="number" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Free Delivery Above (₦)
              </label>
              <Input defaultValue="35000" type="number" />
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
          <Button size="lg" className="gap-2 shadow-xs">
            <Save className="h-4 w-4" />
            Save Store Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
