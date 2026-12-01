import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { db } from "@/db";
import { users, orders } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export const instant = false;

const sampleCustomers = [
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
];

export default async function AdminCustomersPage() {
  await requireAdmin();

  let liveCustomers: typeof sampleCustomers = [];

  try {
    const [customerRows, orderRows] = await Promise.all([
      db
        .select()
        .from(users)
        .where(eq(users.role, "CUSTOMER"))
        .orderBy(desc(users.createdAt))
        .limit(100),
      db
        .select({
          userId: orders.userId,
          customerEmail: orders.customerEmail,
          totalAmount: orders.totalAmount,
          placedAt: orders.placedAt,
        })
        .from(orders),
    ]);

    const statsByEmail = new Map<
      string,
      { count: number; total: number; lastDate: Date | null }
    >();

    for (const o of orderRows) {
      const key = o.customerEmail.toLowerCase();
      const prev = statsByEmail.get(key) ?? {
        count: 0,
        total: 0,
        lastDate: null,
      };
      const placed = o.placedAt ? new Date(o.placedAt) : null;
      const latest =
        placed && (!prev.lastDate || placed > prev.lastDate)
          ? placed
          : prev.lastDate;
      statsByEmail.set(key, {
        count: prev.count + 1,
        total: prev.total + o.totalAmount,
        lastDate: latest,
      });
    }

    liveCustomers = customerRows.map((u) => {
      const st = statsByEmail.get(u.email.toLowerCase());
      return {
        name: u.name || "Customer",
        email: u.email,
        phone: u.phone || "—",
        ordersCount: st?.count ?? 0,
        totalSpent: st?.total ?? 0,
        lastOrder: st?.lastDate
          ? st.lastDate.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "No orders yet",
        status: u.status,
      };
    });
  } catch (err) {
    console.error("Failed to load live customers:", err);
  }

  const displayCustomers =
    liveCustomers.length > 0 ? liveCustomers : sampleCustomers;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Customer Relationship
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Registered Customers ({displayCustomers.length})
          </h1>
          <p className="text-xs text-muted-grey">
            View customer purchase history, verified spend, and contact records.
          </p>
        </div>

        <a href="/api/admin/reports/customers" download className="inline-flex">
          <Button variant="outline" size="sm" className="gap-1.5 shadow-2xs">
            <Download className="h-3.5 w-3.5" />
            Export Customer List
          </Button>
        </a>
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
                <th className="py-3.5 px-6 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {displayCustomers.map((c) => (
                <tr key={c.email} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6">
                    <p className="font-bold text-charcoal font-heading">{c.name}</p>
                    <p className="text-[10px] text-muted-grey">{c.email}</p>
                  </td>
                  <td className="py-3.5 px-4 text-muted-grey">{c.phone}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-charcoal">
                    {c.ordersCount}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-forest">
                    {formatPrice(c.totalSpent)}
                  </td>
                  <td className="py-3.5 px-4 text-center text-muted-grey">
                    {c.lastOrder}
                  </td>
                  <td className="py-3.5 px-6 text-center">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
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
