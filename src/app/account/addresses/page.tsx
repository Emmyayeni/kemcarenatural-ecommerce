import { requireAuth } from "@/lib/permissions";
import { MapPin, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function CustomerAddressesPage() {
  await requireAuth("/account/addresses");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-4">
        <div>
          <h2 className="text-xl font-bold text-charcoal font-heading">
            Saved Delivery Addresses
          </h2>
          <p className="text-xs text-muted-grey">
            Addresses used for shipping calculations and courier dispatch.
          </p>
        </div>
        <Button size="sm" className="gap-1.5 self-start sm:self-auto">
          <Plus className="h-3.5 w-3.5" />
          Add New Address
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Sample Address Card */}
        <div className="rounded-2xl border-2 border-forest/30 bg-white p-6 shadow-2xs space-y-3 relative">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-bold text-deep-forest">
              Default Shipping
            </span>
            <span className="text-xs font-semibold text-charcoal">Home</span>
          </div>

          <div className="text-xs sm:text-sm text-charcoal/80 space-y-1">
            <p className="font-bold text-charcoal font-heading">Amaka Adeleke</p>
            <p>14 Admiralty Way, Lekki Phase 1</p>
            <p>Lekki, Lagos State, 105102</p>
            <p className="text-muted-grey pt-1">+234 809 876 5432</p>
          </div>

          <div className="border-t border-light-border pt-3 flex items-center justify-between text-xs">
            <span className="text-forest font-semibold flex items-center gap-1">
              <Check className="h-3.5 w-3.5" /> Verified Location
            </span>
            <button
              type="button"
              className="text-muted-grey hover:text-forest transition-colors"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
