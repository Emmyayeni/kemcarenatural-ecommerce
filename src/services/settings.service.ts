"use server";

import { db } from "@/db";
import { storeSettings, auditLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/permissions";
import { revalidatePath } from "next/cache";

export interface StoreSettingsData {
  brandName: string;
  supportEmail: string;
  supportPhone: string;
  lagosDeliveryFeeNaira: number;
  nationwideDeliveryFeeNaira: number;
  freeDeliveryThresholdNaira: number;
}

const DEFAULT_SETTINGS: StoreSettingsData = {
  brandName: "Kemcare Natural",
  supportEmail: "wellness@kemcarenatural.com",
  supportPhone: "+234 800 KEMCARE",
  lagosDeliveryFeeNaira: 2500,
  nationwideDeliveryFeeNaira: 4500,
  freeDeliveryThresholdNaira: 35000,
};

export async function getStoreSettings(): Promise<StoreSettingsData> {
  try {
    const rows = await db.select().from(storeSettings);
    const map = new Map<string, unknown>();
    for (const r of rows) {
      map.set(r.key, r.value);
    }

    const brand = map.get("brand_profile") as Partial<StoreSettingsData> | undefined;
    const delivery = map.get("delivery_rates") as Partial<StoreSettingsData> | undefined;

    return {
      brandName: brand?.brandName ?? DEFAULT_SETTINGS.brandName,
      supportEmail: brand?.supportEmail ?? DEFAULT_SETTINGS.supportEmail,
      supportPhone: brand?.supportPhone ?? DEFAULT_SETTINGS.supportPhone,
      lagosDeliveryFeeNaira:
        typeof delivery?.lagosDeliveryFeeNaira === "number"
          ? delivery.lagosDeliveryFeeNaira
          : DEFAULT_SETTINGS.lagosDeliveryFeeNaira,
      nationwideDeliveryFeeNaira:
        typeof delivery?.nationwideDeliveryFeeNaira === "number"
          ? delivery.nationwideDeliveryFeeNaira
          : DEFAULT_SETTINGS.nationwideDeliveryFeeNaira,
      freeDeliveryThresholdNaira:
        typeof delivery?.freeDeliveryThresholdNaira === "number"
          ? delivery.freeDeliveryThresholdNaira
          : DEFAULT_SETTINGS.freeDeliveryThresholdNaira,
    };
  } catch (err) {
    console.warn("getStoreSettings fallback to defaults:", err);
    return DEFAULT_SETTINGS;
  }
}

async function upsertSetting(key: string, value: unknown, description: string) {
  const existing = await db
    .select({ id: storeSettings.id })
    .from(storeSettings)
    .where(eq(storeSettings.key, key))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(storeSettings)
      .set({ value, description, updatedAt: new Date() })
      .where(eq(storeSettings.key, key));
  } else {
    await db.insert(storeSettings).values({
      key,
      value,
      description,
    });
  }
}

export async function saveStoreSettings(
  input: StoreSettingsData
): Promise<{ success: boolean; error?: string }> {
  const admin = await requireAdmin();

  if (!input.brandName.trim() || !input.supportEmail.trim()) {
    return { success: false, error: "Brand name and support email are required." };
  }
  if (
    input.lagosDeliveryFeeNaira < 0 ||
    input.nationwideDeliveryFeeNaira < 0 ||
    input.freeDeliveryThresholdNaira < 0
  ) {
    return { success: false, error: "Delivery rates cannot be negative." };
  }

  try {
    await upsertSetting(
      "brand_profile",
      {
        brandName: input.brandName.trim(),
        supportEmail: input.supportEmail.trim(),
        supportPhone: input.supportPhone.trim(),
      },
      "Storefront brand identity and customer care contact details"
    );

    await upsertSetting(
      "delivery_rates",
      {
        lagosDeliveryFeeNaira: Number(input.lagosDeliveryFeeNaira),
        nationwideDeliveryFeeNaira: Number(input.nationwideDeliveryFeeNaira),
        freeDeliveryThresholdNaira: Number(input.freeDeliveryThresholdNaira),
      },
      "Nigerian regional delivery fees and free shipping threshold (NGN)"
    );

    await db.insert(auditLogs).values({
      actorId: admin.id,
      action: "settings.update",
      resourceType: "store_settings",
      resourceId: "global",
      details: input,
    });

    revalidatePath("/admin/settings");
    revalidatePath("/admin/delivery");
    return { success: true };
  } catch (err) {
    console.error("saveStoreSettings error:", err);
    return { success: false, error: "Failed to save store settings." };
  }
}
