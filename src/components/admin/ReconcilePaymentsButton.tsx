"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reconcilePendingPayments } from "@/services/order.service";

export function ReconcilePaymentsButton() {
  const [isRunning, setIsRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleClick = async () => {
    setIsRunning(true);
    setStatusMsg(null);
    try {
      const res = await reconcilePendingPayments();
      setStatusMsg(res.message);
    } catch {
      setStatusMsg("Reconciliation check failed.");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 shadow-2xs"
        onClick={handleClick}
        disabled={isRunning}
      >
        <RefreshCw className={`h-3.5 w-3.5 ${isRunning ? "animate-spin" : ""}`} />
        {isRunning ? "Reconciling..." : "Reconcile Gateway"}
      </Button>
      {statusMsg && (
        <span className="text-[11px] font-medium text-forest">{statusMsg}</span>
      )}
    </div>
  );
}
