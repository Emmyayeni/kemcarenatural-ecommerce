import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { users, customerProfiles, customerAddresses } from "@/db/schema";

export async function getCustomerProfileByUserId(userId: string) {
  return db.query.customerProfiles.findFirst({
    where: eq(customerProfiles.userId, userId),
    with: {
      addresses: true,
    },
  });
}

export async function getAllCustomers(limit = 50, offset = 0) {
  return db.query.users.findMany({
    where: eq(users.role, "CUSTOMER"),
    with: {
      customerProfile: true,
    },
    orderBy: [desc(users.createdAt)],
    limit,
    offset,
  });
}

export async function getCustomerAddresses(profileId: string) {
  return db
    .select()
    .from(customerAddresses)
    .where(eq(customerAddresses.profileId, profileId));
}
