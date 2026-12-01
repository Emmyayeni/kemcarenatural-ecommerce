import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, customerProfiles } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { RegisterInput, registerInputSchema } from "@/lib/validations/auth";

export class AuthServiceError extends Error {
  constructor(message: string, public code = "AUTH_ERROR") {
    super(message);
    this.name = "AuthServiceError";
  }
}

/**
 * Registers a new CUSTOMER account.
 * Public registration strictly enforces the CUSTOMER role.
 */
export async function registerCustomer(input: RegisterInput) {
  const parsed = registerInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new AuthServiceError(
      parsed.error.issues[0]?.message || "Invalid registration details.",
      "VALIDATION_ERROR"
    );
  }

  const email = parsed.data.email.toLowerCase().trim();

  // Check if user exists
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    throw new AuthServiceError(
      "An account with this email address already exists.",
      "EMAIL_EXISTS"
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);

  // Create user and customer profile
  const [newUser] = await db
    .insert(users)
    .values({
      name: parsed.data.name.trim(),
      email,
      phone: parsed.data.phone?.trim() || null,
      passwordHash,
      role: "CUSTOMER", // Always enforce CUSTOMER on public registration
      status: "ACTIVE",
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    });

  await db.insert(customerProfiles).values({
    userId: newUser.id,
    marketingConsent: false,
  });

  return newUser;
}

/**
 * Updates an authenticated user's password after verifying the current password.
 */
export async function changeUserPassword(params: {
  userId: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  if (!params.currentPassword || !params.newPassword) {
    throw new AuthServiceError("All password fields are required.", "VALIDATION_ERROR");
  }
  if (params.newPassword.length < 8) {
    throw new AuthServiceError(
      "New password must be at least 8 characters long.",
      "VALIDATION_ERROR"
    );
  }
  if (params.newPassword !== params.confirmPassword) {
    throw new AuthServiceError(
      "New password and confirmation do not match.",
      "VALIDATION_ERROR"
    );
  }

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, params.userId))
    .limit(1);

  if (!user || !user.passwordHash) {
    throw new AuthServiceError("Account password cannot be updated.", "NOT_FOUND");
  }

  const valid = await verifyPassword(params.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AuthServiceError("Current password is incorrect.", "INVALID_PASSWORD");
  }

  const newHash = await hashPassword(params.newPassword);
  await db
    .update(users)
    .set({ passwordHash: newHash, updatedAt: new Date() })
    .where(eq(users.id, params.userId));
}
