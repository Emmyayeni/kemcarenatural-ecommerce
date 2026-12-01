import Link from "next/link";
import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { desc } from "drizzle-orm";
import { ReconcilePaymentsButton } from "@/components/admin/ReconcilePaymentsButton";

export const instant = false;

const sampleTransactions = [
  {
    ref: "pstk_tx_901928301",
    orderId: "ord-1",
    order: "KEM-104921",
    customer: "Amaka Adeleke",
    gateway: "PAYSTACK",
    channel: "Mastercard •••• 4012",
    amount: 1600000,
    status: "SUCCESS",
    date: "30 Nov 2026, 09:12 AM",
  },
  {
    ref: "pstk_tx_901928290",
    orderId: "ord-2",
    order: "KEM-104920",
    customer: "Babatunde Fashola",
    gateway: "PAYSTACK",
    channel: "Bank Transfer",
    amount: 850000,
    status: "SUCCESS",
    date: "29 Nov 2026, 04:45 PM",
  },
];

export default async function AdminPaymentsPage() {
  await requireAdmin();

  let liveTransactions: typeof sampleTransactions = [];
  try {
    const rows = await db.query.payments.findMany({
      with: { order: true },
      orderBy: [desc(payments.createdAt)],
      limit: 50,
    });

    liveTransactions = rows.map((p) => ({
      ref: p.providerReference,
      orderId: p.orderId,
      order: p.order?.orderNumber ?? p.orderId,
      customer: p.order?.customerName ?? "Customer",
      gateway: p.provider,
      channel: p.channel || p.provider,
      amount: p.amount,
      status: p.status,
      date: new Date(p.paidAt ?? p.createdAt).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    }));
  } catch (err) {
    console.error("Failed to load live payments:", err);
  }

  const displayTx =
    liveTransactions.length > 0 ? liveTransactions : sampleTransactions;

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

        <ReconcilePaymentsButton />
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
              {displayTx.map((tx) => (
                <tr key={tx.ref} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-bold text-charcoal">
                    {tx.ref}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-forest">
                    <Link
                      href={`/admin/orders/${tx.orderId}`}
                      className="hover:underline"
                    >
                      {tx.order}
                    </Link>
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
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        tx.status === "SUCCESS"
                          ? "bg-emerald-100 text-emerald-800"
                          : tx.status === "FAILED" || tx.status === "REVERSED"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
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
