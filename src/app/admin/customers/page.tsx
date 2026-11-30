import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { Users, Search, Mail, Phone, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const customers = [
  {
    name: "Amaka Adeleke",
    email: "customer@example.com",
    phone: "+234 809 876 5432",
    ordersCount: 3,
    totalSpent: 4250000,
    lastOrder: "Today",
    status: "ACTIVE",
  },
  {
    name: "Babatunde Fashola",
    email: "babatunde@example.com",
    phone: "+234 802 111 3344",
    ordersCount: 2,
    totalSpent: 1700000,
    lastOrder: "Yesterday",
    status: "ACTIVE",
  },
  {
    name: "Ngozi Okonjo",
    email: "ngozi@example.com",
    phone: "+234 803 444 5566",
    ordersCount: 4,
    totalSpent: 5800000,
    lastOrder: "29 Nov 2026",
    status: "ACTIVE",
  },
  {
    name: "Ibrahim Shehu",
    email: "ibrahim@example.com",
    phone: "+234 805 777 8899",
    ordersCount: 1,
    totalSpent: 1400000,
    lastOrder: "28 Nov 2026",
    status: "ACTIVE",
  },
];

export default async function AdminCustomersPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Customer Relationship
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Registered Customers ({customers.length})
          </h1>
          <p className="text-xs text-muted-grey">
            View customer purchase history, verified spend, and contact records.
          </p>
        </div>

        <Button variant="outline" size="sm" className="shadow-2xs">
          Export Customer List
        </Button>
      </div>

      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Customer</th>
                <th className="py-3.5 px-4 font-semibold">Contact</th>
                <th className="py-3.5 px-4 font-semibold text-center">Orders</th>
                <th className="py-3.5 px-4 font-semibold text-right">Lifetime Spend</th>
                <th className="py-3.5 px-4 font-semibold text-center">Last Purchase</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {customers.map((c) => (
                <tr key={c.email} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6">
                    <p className="font-bold text-charcoal font-heading">{c.name}</p>
                    <p className="text-[10px] text-muted-grey">{c.email}</p>
                  </td>
                  <td className="py-3.5 px-4 text-muted-grey">
                    {c.phone}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-charcoal">
                    {c.ordersCount}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-forest">
                    {formatPrice(c.totalSpent)}
                  </td>
                  <td className="py-3.5 px-4 text-center text-muted-grey">
                    {c.lastOrder}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-1 text-muted-grey hover:bg-cream hover:text-charcoal"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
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
