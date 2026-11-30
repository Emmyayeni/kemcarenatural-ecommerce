import { Truck, Clock, ShieldCheck, MapPin } from "lucide-react";

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-3 text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          Delivery Guide
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
          Shipping & Delivery Policy
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-charcoal/70">
          Reliable dispatch across Lagos and all 36 Nigerian States.
        </p>
      </div>

      <div className="mt-12 space-y-8 text-xs sm:text-sm text-charcoal/80 leading-relaxed">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-light-border bg-white p-6 space-y-3 shadow-2xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage text-forest">
              <Truck className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold font-heading text-charcoal">
              Lagos Metropolitan
            </h3>
            <p className="text-xs text-muted-grey">
              Delivery Fee: <strong>₦2,500</strong>
            </p>
            <p>
              Parcels are dispatched with dedicated local couriers. Delivery
              arrives in 1 to 2 business days from order confirmation.
            </p>
          </div>

          <div className="rounded-2xl border border-light-border bg-white p-6 space-y-3 shadow-2xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage text-forest">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold font-heading text-charcoal">
              Nationwide Delivery
            </h3>
            <p className="text-xs text-muted-grey">
              Delivery Fee: <strong>₦4,500</strong>
            </p>
            <p>
              Parcels shipped to Abuja, Rivers, Oyo, Kaduna, Enugu, Kano, and all
              other states arrive in 3 to 5 business days with verified tracking.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-sage/40 border border-light-border p-6 sm:p-8 space-y-3">
          <h3 className="text-base font-bold text-deep-forest font-heading">
            Free Delivery Threshold
          </h3>
          <p>
            All orders totaling <strong>₦35,000</strong> or more qualify for
            complimentary standard delivery anywhere in Nigeria.
          </p>
        </div>

        <div className="space-y-4 rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs">
          <h3 className="text-base font-bold text-charcoal font-heading">
            Packaging & Quality Protection
          </h3>
          <p>
            Each herbal pouch, glass amber tincture bottle, and cosmetic jar is
            hand-inspected, air-sealed, and packaged in recycled protective
            cushioning to prevent temperature or transit degradation.
          </p>
          <p>
            Upon courier collection, you will receive an automated dispatch email
            containing your tracking reference and dispatch status.
          </p>
        </div>
      </div>
    </div>
  );
}
