import { requireAdmin } from "@/lib/permissions";
import { FileSpreadsheet, Download, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const reportTypes = [
  {
    title: "Verified Sales & Revenue Report",
    desc: "Complete accounting of verified sales, gateway fees, and net payouts.",
    format: "CSV / XLSX",
  },
  {
    title: "Order Fulfilment & Dispatch Report",
    desc: "Full order line items, destinations, couriers, and tracking references.",
    format: "CSV",
  },
  {
    title: "Inventory Balances & Movements Ledger",
    desc: "Historical SKU movements, adjustments, and current physical balances.",
    format: "CSV",
  },
  {
    title: "Customer Lifetime Value Report",
    desc: "Customer acquisition dates, verified order volume, and lifetime spend.",
    format: "CSV",
  },
];

export default async function AdminReportsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Business Intelligence
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Reports & Data Exports
          </h1>
          <p className="text-xs text-muted-grey">
            Export authoritative relational business data for offline auditing and accounting.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-light-border bg-white px-4 py-2 text-xs font-semibold text-charcoal shadow-2xs">
          <Calendar className="h-3.5 w-3.5 text-forest" />
          <span>Range: All Time</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {reportTypes.map((r, i) => (
          <div
            key={i}
            className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage text-forest">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                {r.title}
              </h2>
              <p className="text-xs text-muted-grey leading-relaxed">{r.desc}</p>
            </div>

            <div className="border-t border-light-border pt-4 flex items-center justify-between">
              <span className="font-mono text-[11px] text-muted-grey">
                Format: {r.format}
              </span>
              <Button variant="outline" size="sm" className="gap-1.5 shadow-2xs">
                <Download className="h-3.5 w-3.5" />
                Download Export
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
