import { requireAdmin } from "@/lib/permissions";
import { getStoreSettings } from "@/services/settings.service";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getStoreSettings();

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-light-border pb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          System Configuration
        </span>
        <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
          Store & Operational Settings
        </h1>
        <p className="text-xs text-muted-grey">
          Configure delivery rates, business contact info, and payment parameters.
        </p>
      </div>

      <SettingsForm initial={settings} />
    </div>
  );
}
