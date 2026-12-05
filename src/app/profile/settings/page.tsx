import { requireAuth } from "@/lib/permissions";
import { Shield, KeyRound } from "lucide-react";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";

export const instant = false;

export default async function CustomerSettingsPage() {
  await requireAuth("/profile/settings");

  return (
    <div className="space-y-6">
      <div className="border-b border-light-border pb-4">
        <h2 className="text-xl font-bold text-charcoal font-heading">
          Settings & Security
        </h2>
        <p className="text-xs text-muted-grey">
          Manage your credentials and session protection.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Password Update Form */}
        <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-forest" />
            <h3 className="text-base font-bold font-heading text-charcoal">
              Change Password
            </h3>
          </div>

          <ChangePasswordForm />
        </div>

        {/* Account Information & 2FA Info */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-forest" />
              <h3 className="text-base font-bold font-heading text-charcoal">
                Account Protection
              </h3>
            </div>
            <p className="text-xs text-charcoal/75 leading-relaxed">
              Your account is secured with salted bcrypt hashing and encrypted
              session cookies. Only you have access to your saved personal
              addresses and private order details.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Session Encrypted (TLS 1.3)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
