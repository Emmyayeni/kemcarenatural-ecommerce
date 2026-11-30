import { requireAdmin } from "@/lib/permissions";
import { Plus, Megaphone, Tag, Users, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const coupons = [
  {
    code: "WELLNESS10",
    discount: "10% Off",
    minSpend: "₦15,000",
    uses: 24,
    status: "ACTIVE",
  },
  {
    code: "HARVEST2026",
    discount: "₦2,000 Off",
    minSpend: "₦25,000",
    uses: 11,
    status: "ACTIVE",
  },
];

export default async function AdminMarketingPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Growth & Campaigns
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Promotions & Newsletter Subscribers
          </h1>
          <p className="text-xs text-muted-grey">
            Manage checkout coupon codes, promotional discounts, and verified subscriber audiences.
          </p>
        </div>

        <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
          <Plus className="h-3.5 w-3.5" />
          Create Coupon
        </Button>
      </div>

      {/* Coupons Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-forest" />
            <h2 className="text-sm font-bold text-charcoal font-heading">
              Active Coupon Codes
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Coupon Code</th>
                <th className="py-3.5 px-4 font-semibold">Discount</th>
                <th className="py-3.5 px-4 font-semibold">Minimum Spend</th>
                <th className="py-3.5 px-4 font-semibold text-center">Total Uses</th>
                <th className="py-3.5 px-6 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {coupons.map((c) => (
                <tr key={c.code} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3 px-6 font-mono font-bold text-forest text-sm">
                    {c.code}
                  </td>
                  <td className="py-3 px-4 font-bold text-charcoal">
                    {c.discount}
                  </td>
                  <td className="py-3 px-4 text-muted-grey">{c.minSpend}</td>
                  <td className="py-3 px-4 text-center font-bold text-charcoal">
                    {c.uses}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
