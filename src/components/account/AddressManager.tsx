"use client";

import { useState } from "react";
import { MapPin, Plus, Check, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SavedAddressItem,
  saveCustomerAddress,
  deleteCustomerAddress,
} from "@/services/address.service";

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

export function AddressManager({
  initialAddresses,
  defaultName,
}: {
  initialAddresses: SavedAddressItem[];
  defaultName?: string | null;
}) {
  const [addresses, setAddresses] = useState<SavedAddressItem[]>(initialAddresses);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [label, setLabel] = useState("Home");
  const [recipientName, setRecipientName] = useState(defaultName || "");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Lagos");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [isDefaultShipping, setIsDefaultShipping] = useState(true);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await saveCustomerAddress({
        label,
        recipientName,
        recipientPhone,
        streetAddress,
        city,
        state,
        deliveryInstructions,
        isDefaultShipping,
      });

      if (!res.success || !res.address) {
        setError(res.error || "Failed to save address.");
        setIsSubmitting(false);
        return;
      }

      setAddresses((prev) => {
        const updated = isDefaultShipping
          ? prev.map((a) => ({ ...a, isDefaultShipping: false }))
          : prev;
        return [res.address!, ...updated];
      });

      setStreetAddress("");
      setCity("");
      setDeliveryInstructions("");
      setShowModal(false);
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await deleteCustomerAddress(id);
    if (res.success) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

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
        <Button
          size="sm"
          onClick={() => setShowModal(true)}
          className="gap-1.5 self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          Add New Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-light-border bg-white p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-forest mx-auto mb-3">
            <MapPin className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-charcoal font-heading">
            No saved addresses yet
          </h3>
          <p className="mt-1 text-xs text-muted-grey max-w-sm mx-auto">
            Save your Lagos, Abuja, or nationwide delivery details for faster checkout.
          </p>
          <Button size="sm" onClick={() => setShowModal(true)} className="mt-5">
            Add Delivery Address
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`rounded-2xl bg-white p-6 shadow-2xs space-y-3 relative ${
                addr.isDefaultShipping
                  ? "border-2 border-forest/40"
                  : "border border-light-border"
              }`}
            >
              <div className="flex items-center justify-between">
                {addr.isDefaultShipping ? (
                  <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-bold text-deep-forest">
                    Default Shipping
                  </span>
                ) : (
                  <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-medium text-muted-grey">
                    Saved Location
                  </span>
                )}
                <span className="text-xs font-semibold text-charcoal">{addr.label}</span>
              </div>

              <div className="text-xs sm:text-sm text-charcoal/80 space-y-1">
                <p className="font-bold text-charcoal font-heading">{addr.recipientName}</p>
                <p>{addr.streetAddress}</p>
                <p>
                  {addr.city}, {addr.state}
                </p>
                <p className="text-muted-grey pt-1">{addr.recipientPhone}</p>
                {addr.deliveryInstructions && (
                  <p className="text-[11px] text-muted-grey italic pt-1">
                    Note: {addr.deliveryInstructions}
                  </p>
                )}
              </div>

              <div className="border-t border-light-border pt-3 flex items-center justify-between text-xs">
                <span className="text-forest font-semibold flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Verified Nigerian Zone
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  className="inline-flex items-center gap-1 text-muted-grey hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Address Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-light-border pb-3">
              <h2 className="text-lg font-bold text-charcoal font-heading">
                Add Delivery Address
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

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Address Label
                  </label>
                  <Input
                    required
                    placeholder="Home, Office"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Recipient Name
                  </label>
                  <Input
                    required
                    placeholder="Amaka Adeleke"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Phone Number
                  </label>
                  <Input
                    required
                    type="tel"
                    placeholder="+234 800 000 0000"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    State
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                  >
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    City / LGA
                  </label>
                  <Input
                    required
                    placeholder="Lekki, Ikeja, Garki"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase text-charcoal/70">
                    Delivery Note (Optional)
                  </label>
                  <Input
                    placeholder="Call at security gate"
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Street Address & Landmark
                </label>
                <Input
                  required
                  placeholder="House number, street name, nearest landmark"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-charcoal">
                <input
                  type="checkbox"
                  checked={isDefaultShipping}
                  onChange={(e) => setIsDefaultShipping(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-forest focus:ring-forest"
                />
                Set as default shipping address
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-light-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Address"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
