import { requireAdmin } from "@/lib/permissions";
import { Boxes, Plus, AlertCircle, History, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const inventoryItems = [
  {
    name: "Kemcare Pure Moringa Leaf Powder (250g)",
    sku: "KEM-MOR-250G",
    physical: 47,
    reserved: 2,
    available: 45,
    threshold: 5,
    status: "HEALTHY",
  },
  {
    name: "Vitality Herbal Tea Infusion (20 bags)",
    sku: "KEM-TEA-20P",
    physical: 61,
    reserved: 1,
    available: 60,
    threshold: 5,
    status: "HEALTHY",
  },
  {
    name: "Organic Cold-Pressed Neem Oil (100ml)",
    sku: "KEM-OIL-100ML",
    physical: 35,
    reserved: 0,
    available: 35,
    threshold: 5,
    status: "HEALTHY",
  },
  {
    name: "Restorative African Shea & Calendula Butter (200g)",
    sku: "KEM-BTR-200G",
    physical: 43,
    reserved: 3,
    available: 40,
    threshold: 5,
    status: "HEALTHY",
  },
];

const recentMovements = [
  {
    sku: "KEM-MOR-250G",
    type: "RESERVATION",
    change: "-2 units",
    prev: 47,
    curr: 45,
    reason: "Order KEM-104921 checkout session",
    time: "15m ago",
  },
  {
    sku: "KEM-BTR-200G",
    type: "SALE",
    change: "-1 unit",
    prev: 44,
    curr: 43,
    reason: "Order KEM-104919 fulfilled & shipped",
    time: "2h ago",
  },
  {
    sku: "KEM-TEA-20P",
    type: "RESTOCK",
    change: "+30 units",
    prev: 31,
    curr: 61,
    reason: "New harvest batch milling received",
    time: "1d ago",
  },
];

export default async function AdminInventoryPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Stock Management
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Inventory & Stock Ledger
          </h1>
          <p className="text-xs text-muted-grey">
            Available stock is calculated as: Physical Stock − Reserved Stock.
          </p>
        </div>

        <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
          <Plus className="h-3.5 w-3.5" />
          Record Stock Adjustment
        </Button>
      </div>

      {/* Stock Balances Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40">
          <h2 className="text-sm font-bold text-charcoal font-heading">
            Current SKU Stock Balances
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/20 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">SKU / Product</th>
                <th className="py-3.5 px-4 font-semibold text-center">Physical</th>
                <th className="py-3.5 px-4 font-semibold text-center">Reserved</th>
                <th className="py-3.5 px-4 font-semibold text-center font-bold text-forest">Available</th>
                <th className="py-3.5 px-4 font-semibold text-center">Threshold</th>
                <th className="py-3.5 px-6 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {inventoryItems.map((item) => (
                <tr key={item.sku} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3 px-6">
                    <p className="font-bold text-charcoal font-heading">
                      {item.name}
                    </p>
                    <p className="font-mono text-[10px] text-muted-grey">
                      {item.sku}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-center font-medium text-charcoal">
                    {item.physical}
                  </td>
                  <td className="py-3 px-4 text-center text-amber-700 font-semibold">
                    {item.reserved}
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-forest text-sm">
                    {item.available}
                  </td>
                  <td className="py-3 px-4 text-center text-muted-grey">
                    {item.threshold}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement Audit Ledger */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-light-border p-4 bg-cream/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-forest" />
            <h2 className="text-sm font-bold text-charcoal font-heading">
              Immutable Stock Movement Ledger
            </h2>
          </div>
          <span className="text-[11px] text-muted-grey">
            Every change creates a transactional audit record
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border text-muted-grey">
              <tr>
                <th className="py-3 px-6 font-semibold">SKU</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Change</th>
                <th className="py-3 px-4 font-semibold">Before → After</th>
                <th className="py-3 px-6 font-semibold">Reason</th>
                <th className="py-3 px-6 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {recentMovements.map((m, i) => (
                <tr key={i} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3 px-6 font-mono font-bold text-charcoal">
                    {m.sku}
                  </td>
                  <td className="py-3 px-4">
                    <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-semibold text-deep-forest">
                      {m.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-charcoal">
                    {m.change}
                  </td>
                  <td className="py-3 px-4 text-muted-grey">
                    {m.prev} → {m.curr}
                  </td>
                  <td className="py-3 px-6 text-charcoal">{m.reason}</td>
                  <td className="py-3 px-6 text-right text-muted-grey">
                    {m.time}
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
