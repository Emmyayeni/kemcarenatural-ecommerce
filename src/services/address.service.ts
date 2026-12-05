"use server";

import { db } from "@/db";
import { customerProfiles, customerAddresses } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "@/lib/permissions";
import { revalidatePath } from "next/cache";

export interface SavedAddressItem {
  id: string;
  label: string;
  recipientName: string;
  recipientPhone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode?: string | null;
  deliveryInstructions?: string | null;
  isDefaultShipping: boolean;
}

async function getOrCreateProfileId(userId: string): Promise<string> {
  const existing = await db.query.customerProfiles.findFirst({
    where: eq(customerProfiles.userId, userId),
    columns: { id: true },
  });

  if (existing) return existing.id;

  const [created] = await db
    .insert(customerProfiles)
    .values({ userId })
    .returning({ id: customerProfiles.id });

  return created.id;
}

export async function getCustomerAddresses(): Promise<SavedAddressItem[]> {
  const user = await requireAuth("/profile/addresses");

  try {
    const profile = await db.query.customerProfiles.findFirst({
      where: eq(customerProfiles.userId, user.id),
    });

    if (!profile) return [];

    const rows = await db.query.customerAddresses.findMany({
      where: eq(customerAddresses.profileId, profile.id),
      orderBy: [desc(customerAddresses.isDefaultShipping), desc(customerAddresses.createdAt)],
    });

    return rows.map((r) => ({
      id: r.id,
      label: r.label,
      recipientName: r.recipientName,
      recipientPhone: r.recipientPhone,
      streetAddress: r.streetAddress,
      city: r.city,
      state: r.state,
      postalCode: r.postalCode,
      deliveryInstructions: r.deliveryInstructions,
      isDefaultShipping: r.isDefaultShipping,
    }));
  } catch (err) {
    console.warn("Failed to load customer addresses:", err);
    return [];
  }
}

export async function saveCustomerAddress(input: {
  label: string;
  recipientName: string;
  recipientPhone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode?: string;
  deliveryInstructions?: string;
  isDefaultShipping: boolean;
}): Promise<{ success: boolean; address?: SavedAddressItem; error?: string }> {
  const user = await requireAuth("/profile/addresses");

  try {
    const profileId = await getOrCreateProfileId(user.id);

    if (input.isDefaultShipping) {
      await db
        .update(customerAddresses)
        .set({ isDefaultShipping: false })
        .where(eq(customerAddresses.profileId, profileId));
    }

    const [created] = await db
      .insert(customerAddresses)
      .values({
        profileId,
        label: input.label.trim() || "Home",
        recipientName: input.recipientName.trim(),
        recipientPhone: input.recipientPhone.trim(),
        streetAddress: input.streetAddress.trim(),
        city: input.city.trim(),
        state: input.state,
        postalCode: input.postalCode?.trim() || null,
        deliveryInstructions: input.deliveryInstructions?.trim() || null,
        isDefaultShipping: input.isDefaultShipping,
      })
      .returning();

    revalidatePath("/profile/addresses");
    return {
      success: true,
      address: {
        id: created.id,
        label: created.label,
        recipientName: created.recipientName,
        recipientPhone: created.recipientPhone,
        streetAddress: created.streetAddress,
        city: created.city,
        state: created.state,
        postalCode: created.postalCode,
        deliveryInstructions: created.deliveryInstructions,
        isDefaultShipping: created.isDefaultShipping,
      },
    };
  } catch (err) {
    console.error("saveCustomerAddress error:", err);
    return { success: false, error: "Could not save address. Please try again." };
  }
}

export async function deleteCustomerAddress(addressId: string): Promise<{ success: boolean }> {
  const user = await requireAuth("/profile/addresses");

  try {
    const profile = await db.query.customerProfiles.findFirst({
      where: eq(customerProfiles.userId, user.id),
      columns: { id: true },
    });

    if (!profile) return { success: false };

    await db
      .delete(customerAddresses)
      .where(and(eq(customerAddresses.id, addressId), eq(customerAddresses.profileId, profile.id)));

    revalidatePath("/profile/addresses");
    return { success: true };
  } catch (err) {
    console.error("deleteCustomerAddress error:", err);
    return { success: false };
  }
}
