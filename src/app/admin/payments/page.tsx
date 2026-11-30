import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { CreditCard, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const transactions = [
  {
    ref: "pstk_tx_901928301",
    order: "KEM-104921",
    customer: "Amaka Adeleke",
    gateway: "PAYSTACK",
    channel: "Mastercard •••• 4012",
    amount: 1600000,
    status: "SUCCESSFUL",
    date: "30 Nov 2026, 09:12 AM",
  },
  {
    ref: "pstk_tx_901928290",
    order: "KEM-104920",
    customer: "Babatunde Fashola",
    gateway: "PAYSTACK",
    channel: "Bank Transfer",
    amount: 850000,
    status: "SUCCESSFUL",
    date: "29 Nov 2026, 04:45 PM",
  },
  {
    ref: "opay_tx_772019401",
    order: "KEM-104919",
    customer: "Ngozi Okonjo",
    gateway: "OPAY",
    channel: "OPay Wallet",
    amount: 2420000,
    status: "SUCCESSFUL",
    date: "29 Nov 2026, 02:18 PM",
  },
];

export default async function AdminPaymentsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Financial Management
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Payments & Gateway Reconciliation
          </h1>
          <p className="text-xs text-muted-grey">
            Every payment attempt is verified server-side using idempotent references with Paystack and OPay.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 shadow-2xs">
            <RefreshCw className="h-3.5 w-3.5" />
            Reconcile Gateway
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Gateway Ref</th>
                <th className="py-3.5 px-4 font-semibold">Order #</th>
                <th className="py-3.5 px-4 font-semibold">Customer</th>
                <th className="py-3.5 px-4 font-semibold">Channel</th>
                <th className="py-3.5 px-4 font-semibold text-right">Amount</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {transactions.map((tx) => (
                <tr key={tx.ref} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-bold text-charcoal">
                    {tx.ref}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-forest">
                    {tx.order}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-charcoal">
                    {tx.customer}
                  </td>
                  <td className="py-3.5 px-4 text-muted-grey">
                    <span className="font-semibold text-charcoal">{tx.gateway}</span>
                    <span className="block text-[10px]">{tx.channel}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-forest">
                    {formatPrice(tx.amount)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right text-muted-grey">
                    {tx.date}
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
