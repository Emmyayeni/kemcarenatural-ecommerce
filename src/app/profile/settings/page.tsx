import { requireAuth } from "@/lib/permissions";
import { Shield, KeyRound, Mail, Bell } from "lucide-react";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";
import { EmailChangeForm } from "@/components/account/EmailChangeForm";
import { EmailPreferencesForm } from "@/components/account/EmailPreferencesForm";
import { getEmailPreferences } from "@/services/auth.service";

export const instant = false;

export default async function CustomerSettingsPage() {
  const user = await requireAuth("/profile/settings");
  const preferences = await getEmailPreferences(user.id);

  return (
    <div className="space-y-6">
      <div className="border-b border-light-border pb-4">
        <h2 className="text-xl font-bold text-charcoal font-heading">
          Settings & Security
        </h2>
        <p className="text-xs text-muted-grey">
          Manage your credentials, email address, and notification preferences.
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

        {/* Email Change & Preferences */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-forest" />
              <h3 className="text-base font-bold font-heading text-charcoal">
                Change Email Address
              </h3>
            </div>
            <EmailChangeForm currentEmail={user.email || ""} />
          </div>

          <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-forest" />
              <h3 className="text-base font-bold font-heading text-charcoal">
                Email Notification Preferences
              </h3>
            </div>
            <EmailPreferencesForm
              initialPreferences={{
                securityAlerts: preferences.securityAlerts,
                accountUpdates: preferences.accountUpdates,
                marketingEmails: preferences.marketingEmails,
              }}
            />
          </div>

          <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-forest" />
              <h3 className="text-base font-bold font-heading text-charcoal">
                Account Protection
              </h3>
            </div>
            <p className="text-xs text-charcoal/75 leading-relaxed">
              Your account is secured with salted bcrypt hashing and encrypted
              session cookies. Updating your password or email automatically
              rotates active sessions.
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
