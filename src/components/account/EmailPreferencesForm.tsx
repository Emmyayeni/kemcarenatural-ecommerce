"use client";

import { useActionState } from "react";
import { updateEmailPreferencesAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface EmailPreferencesFormProps {
  initialPreferences: {
    securityAlerts: boolean;
    accountUpdates: boolean;
    marketingEmails: boolean;
  };
}

export function EmailPreferencesForm({
  initialPreferences,
}: EmailPreferencesFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateEmailPreferencesAction,
    null
  );

  return (
    <form action={formAction} className="space-y-4 pt-1">
      {state?.error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state?.success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{state.success}</span>
        </div>
      )}

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          name="securityAlerts"
          defaultChecked={initialPreferences.securityAlerts}
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-forest focus:ring-forest"
        />
        <div>
          <p className="text-xs font-semibold text-charcoal">
            Security alerts
          </p>
          <p className="text-[11px] text-muted-grey">
            Receive notifications for password updates, email changes, and
            account security events.
          </p>
        </div>
      </label>

      <label className="flex items-start gap-3 cursor-pointer border-t border-light-border pt-3">
        <input
          type="checkbox"
          name="accountUpdates"
          defaultChecked={initialPreferences.accountUpdates}
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-forest focus:ring-forest"
        />
        <div>
          <p className="text-xs font-semibold text-charcoal">
            Account &amp; order updates
          </p>
          <p className="text-[11px] text-muted-grey">
            Important transactional updates regarding your account activity.
          </p>
        </div>
      </label>

      <label className="flex items-start gap-3 cursor-pointer border-t border-light-border pt-3">
        <input
          type="checkbox"
          name="marketingEmails"
          defaultChecked={initialPreferences.marketingEmails}
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-forest focus:ring-forest"
        />
        <div>
          <p className="text-xs font-semibold text-charcoal">
            Seasonal apothecary notes
          </p>
          <p className="text-[11px] text-muted-grey">
            Occasional botanical wellness guides and new formulation releases.
          </p>
        </div>
      </label>

      <Button type="submit" size="sm" variant="outline" disabled={isPending}>
        {isPending ? "Saving..." : "Save Preferences"}
      </Button>
    </form>
  );
}
