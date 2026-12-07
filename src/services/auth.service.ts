import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { db, transactionDb } from "@/db";
import {
  authTokens,
  customerProfiles,
  emailNotificationPreferences,
  users,
} from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth";
import {
  RegisterInput,
  passwordSchema,
  registerInputSchema,
} from "@/lib/validations/auth";
import {
  TOKEN_TTL_MS,
  generateSecureToken,
  getAppUrl,
  hashToken,
} from "@/lib/security/tokens";
import { sendEmail } from "@/lib/email/resend";
import {
  renderEmailChangeEmail,
  renderPasswordChangedEmail,
  renderPasswordResetEmail,
  renderSecurityNotificationEmail,
  renderVerificationEmail,
  renderWelcomeEmail,
} from "@/lib/email/templates";

export class AuthServiceError extends Error {
  constructor(message: string, public code = "AUTH_ERROR") {
    super(message);
    this.name = "AuthServiceError";
  }
}

export type TokenValidationFailureReason =
  | "INVALID"
  | "EXPIRED"
  | "ALREADY_USED"
  | "EMAIL_TAKEN";

/**
 * Registers a new CUSTOMER account in PENDING_VERIFICATION status,
 * stores a hashed verification token, and dispatches a verification email.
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
  const rawToken = generateSecureToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS.EMAIL_VERIFICATION);

  const newUser = await transactionDb.transaction(async (tx) => {
    const [created] = await tx
      .insert(users)
      .values({
        name: parsed.data.name.trim(),
        email,
        phone: parsed.data.phone?.trim() || null,
        passwordHash,
        role: "CUSTOMER",
        status: "PENDING_VERIFICATION",
        emailVerified: null,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    await tx.insert(customerProfiles).values({
      userId: created.id,
      marketingConsent: false,
    });

    await tx.insert(emailNotificationPreferences).values({
      userId: created.id,
      securityAlerts: true,
      accountUpdates: true,
      marketingEmails: false,
    });

    await tx.insert(authTokens).values({
      userId: created.id,
      type: "EMAIL_VERIFICATION",
      tokenHash,
      expiresAt,
    });

    return created;
  });

  const verifyUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const template = renderVerificationEmail({
    name: newUser.name || "Customer",
    verifyUrl,
    expiresInHours: 24,
  });

  const emailResult = await sendEmail({
    to: newUser.email,
    recipientId: newUser.id,
    template: "EMAIL_VERIFICATION",
    ...template,
  });

  return {
    ...newUser,
    emailAccepted: emailResult.accepted,
  };
}

/**
 * Validates an email verification token, activates the account atomically,
 * invalidates the token, and sends a welcome email.
 */
export async function verifyEmailByToken(rawToken: string): Promise<
  | { ok: true; email: string }
  | { ok: false; reason: TokenValidationFailureReason; message: string }
> {
  if (!rawToken || rawToken.length < 10) {
    return {
      ok: false,
      reason: "INVALID",
      message: "The verification link is invalid or incomplete.",
    };
  }

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const outcome = await transactionDb.transaction(async (tx) => {
    const [tokenRecord] = await tx
      .select()
      .from(authTokens)
      .where(
        and(
          eq(authTokens.tokenHash, tokenHash),
          eq(authTokens.type, "EMAIL_VERIFICATION")
        )
      )
      .limit(1);

    if (!tokenRecord) {
      return {
        ok: false as const,
        reason: "INVALID" as const,
        message: "This verification link is invalid.",
      };
    }

    if (tokenRecord.usedAt) {
      return {
        ok: false as const,
        reason: "ALREADY_USED" as const,
        message: "This verification link has already been used.",
      };
    }

    if (tokenRecord.expiresAt <= now) {
      return {
        ok: false as const,
        reason: "EXPIRED" as const,
        message: "This verification link has expired. Please request a new one.",
      };
    }

    const [consumed] = await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(and(eq(authTokens.id, tokenRecord.id), isNull(authTokens.usedAt)))
      .returning({ id: authTokens.id });

    if (!consumed) {
      return {
        ok: false as const,
        reason: "ALREADY_USED" as const,
        message: "This verification link has already been used.",
      };
    }

    // Mark any other unused verification tokens for this user as used
    await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(authTokens.userId, tokenRecord.userId),
          eq(authTokens.type, "EMAIL_VERIFICATION"),
          isNull(authTokens.usedAt)
        )
      );

    const [updatedUser] = await tx
      .update(users)
      .set({
        emailVerified: now,
        status: "ACTIVE",
        updatedAt: now,
      })
      .where(eq(users.id, tokenRecord.userId))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
      });

    if (!updatedUser) {
      return {
        ok: false as const,
        reason: "INVALID" as const,
        message: "Account could not be found.",
      };
    }

    return { ok: true as const, user: updatedUser };
  });

  if (!outcome.ok) {
    return outcome;
  }

  const welcomeTemplate = renderWelcomeEmail({
    name: outcome.user.name || "Customer",
    appUrl: `${getAppUrl()}/shop`,
  });

  await sendEmail({
    to: outcome.user.email,
    recipientId: outcome.user.id,
    template: "WELCOME",
    ...welcomeTemplate,
  });

  return { ok: true, email: outcome.user.email };
}

/**
 * Resends a verification email for unverified accounts.
 * Enumeration-safe: silently succeeds when the email does not exist or is already active.
 */
export async function resendVerificationEmail(rawEmail: string): Promise<{
  emailAccepted: boolean;
}> {
  const email = rawEmail.toLowerCase().trim();
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      status: users.status,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user || user.status !== "PENDING_VERIFICATION") {
    return { emailAccepted: true };
  }

  const rawToken = generateSecureToken();
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_TTL_MS.EMAIL_VERIFICATION);

  await transactionDb.transaction(async (tx) => {
    await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(authTokens.userId, user.id),
          eq(authTokens.type, "EMAIL_VERIFICATION"),
          isNull(authTokens.usedAt)
        )
      );

    await tx.insert(authTokens).values({
      userId: user.id,
      type: "EMAIL_VERIFICATION",
      tokenHash,
      expiresAt,
    });
  });

  const verifyUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const template = renderVerificationEmail({
    name: user.name || "Customer",
    verifyUrl,
    expiresInHours: 24,
  });

  const result = await sendEmail({
    to: user.email,
    recipientId: user.id,
    template: "EMAIL_VERIFICATION",
    ...template,
  });

  return { emailAccepted: result.accepted };
}

/**
 * Initiates a password reset without revealing whether the email exists.
 */
export async function requestPasswordReset(rawEmail: string): Promise<void> {
  const email = rawEmail.toLowerCase().trim();
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      passwordHash: users.passwordHash,
      status: users.status,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user || !user.passwordHash || user.status === "SUSPENDED") {
    return;
  }

  const rawToken = generateSecureToken();
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_TTL_MS.PASSWORD_RESET);

  await transactionDb.transaction(async (tx) => {
    await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(authTokens.userId, user.id),
          eq(authTokens.type, "PASSWORD_RESET"),
          isNull(authTokens.usedAt)
        )
      );

    await tx.insert(authTokens).values({
      userId: user.id,
      type: "PASSWORD_RESET",
      tokenHash,
      expiresAt,
    });
  });

  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const template = renderPasswordResetEmail({
    name: user.name || "Customer",
    resetUrl,
    expiresInMinutes: 20,
  });

  await sendEmail({
    to: user.email,
    recipientId: user.id,
    template: "PASSWORD_RESET",
    ...template,
  });
}

/**
 * Checks whether a password reset token is currently valid (not used, not expired).
 */
export async function validatePasswordResetToken(rawToken: string): Promise<
  | { valid: true }
  | { valid: false; reason: TokenValidationFailureReason; message: string }
> {
  if (!rawToken || rawToken.length < 10) {
    return {
      valid: false,
      reason: "INVALID",
      message: "This password reset link is invalid.",
    };
  }

  const tokenHash = hashToken(rawToken);
  const [tokenRecord] = await db
    .select({
      usedAt: authTokens.usedAt,
      expiresAt: authTokens.expiresAt,
    })
    .from(authTokens)
    .where(
      and(
        eq(authTokens.tokenHash, tokenHash),
        eq(authTokens.type, "PASSWORD_RESET")
      )
    )
    .limit(1);

  if (!tokenRecord) {
    return {
      valid: false,
      reason: "INVALID",
      message: "This password reset link is invalid.",
    };
  }
  if (tokenRecord.usedAt) {
    return {
      valid: false,
      reason: "ALREADY_USED",
      message: "This password reset link has already been used.",
    };
  }
  if (tokenRecord.expiresAt <= new Date()) {
    return {
      valid: false,
      reason: "EXPIRED",
      message: "This password reset link has expired. Please request a new one.",
    };
  }

  return { valid: true };
}

/**
 * Resets a user's password using a single-use reset token, invalidates existing
 * JWT sessions via tokenVersion increment, and sends a confirmation email.
 */
export async function resetPasswordWithToken(params: {
  token: string;
  password: string;
}): Promise<
  | { ok: true }
  | { ok: false; reason: TokenValidationFailureReason | "VALIDATION"; message: string }
> {
  const parsedPassword = passwordSchema.safeParse(params.password);
  if (!parsedPassword.success) {
    return {
      ok: false,
      reason: "VALIDATION",
      message: parsedPassword.error.issues[0]?.message || "Invalid password.",
    };
  }

  if (!params.token || params.token.length < 10) {
    return {
      ok: false,
      reason: "INVALID",
      message: "This password reset link is invalid.",
    };
  }

  const tokenHash = hashToken(params.token);
  const newHash = await hashPassword(parsedPassword.data);
  const now = new Date();

  const outcome = await transactionDb.transaction(async (tx) => {
    const [tokenRecord] = await tx
      .select()
      .from(authTokens)
      .where(
        and(
          eq(authTokens.tokenHash, tokenHash),
          eq(authTokens.type, "PASSWORD_RESET")
        )
      )
      .limit(1);

    if (!tokenRecord) {
      return {
        ok: false as const,
        reason: "INVALID" as const,
        message: "This password reset link is invalid.",
      };
    }

    if (tokenRecord.usedAt) {
      return {
        ok: false as const,
        reason: "ALREADY_USED" as const,
        message: "This password reset link has already been used.",
      };
    }

    if (tokenRecord.expiresAt <= now) {
      return {
        ok: false as const,
        reason: "EXPIRED" as const,
        message: "This password reset link has expired. Please request a new one.",
      };
    }

    const [consumed] = await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(and(eq(authTokens.id, tokenRecord.id), isNull(authTokens.usedAt)))
      .returning({ id: authTokens.id });

    if (!consumed) {
      return {
        ok: false as const,
        reason: "ALREADY_USED" as const,
        message: "This password reset link has already been used.",
      };
    }

    await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(authTokens.userId, tokenRecord.userId),
          eq(authTokens.type, "PASSWORD_RESET"),
          isNull(authTokens.usedAt)
        )
      );

    const [updatedUser] = await tx
      .update(users)
      .set({
        passwordHash: newHash,
        tokenVersion: sql`${users.tokenVersion} + 1`,
        updatedAt: now,
      })
      .where(eq(users.id, tokenRecord.userId))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
      });

    if (!updatedUser) {
      return {
        ok: false as const,
        reason: "INVALID" as const,
        message: "Account could not be found.",
      };
    }

    return { ok: true as const, user: updatedUser };
  });

  if (!outcome.ok) {
    return outcome;
  }

  const changedTemplate = renderPasswordChangedEmail({
    name: outcome.user.name || "Customer",
    changedAt: now,
  });

  await sendEmail({
    to: outcome.user.email,
    recipientId: outcome.user.id,
    template: "PASSWORD_CHANGED",
    ...changedTemplate,
  });

  return { ok: true };
}

/**
 * Updates an authenticated user's password after verifying the current password,
 * increments tokenVersion, and dispatches a password changed confirmation email.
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
  const parsedNew = passwordSchema.safeParse(params.newPassword);
  if (!parsedNew.success) {
    throw new AuthServiceError(
      parsedNew.error.issues[0]?.message ||
        "New password must be at least 8 characters with 1 uppercase letter and 1 number.",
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
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      passwordHash: users.passwordHash,
    })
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
  const now = new Date();
  await db
    .update(users)
    .set({
      passwordHash: newHash,
      tokenVersion: sql`${users.tokenVersion} + 1`,
      updatedAt: now,
    })
    .where(eq(users.id, params.userId));

  const template = renderPasswordChangedEmail({
    name: user.name || "Customer",
    changedAt: now,
  });

  await sendEmail({
    to: user.email,
    recipientId: user.id,
    template: "PASSWORD_CHANGED",
    ...template,
  });
}

/**
 * Initiates a secure email change by verifying the user's password and sending
 * a confirmation link to the NEW email address before updating the account.
 */
export async function requestEmailChange(params: {
  userId: string;
  currentPassword: string;
  newEmail: string;
}) {
  const normalizedNewEmail = params.newEmail.toLowerCase().trim();

  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.id, params.userId))
    .limit(1);

  if (!user || !user.passwordHash) {
    throw new AuthServiceError("Account not found.", "NOT_FOUND");
  }

  const validPassword = await verifyPassword(
    params.currentPassword,
    user.passwordHash
  );
  if (!validPassword) {
    throw new AuthServiceError("Current password is incorrect.", "INVALID_PASSWORD");
  }

  if (user.email.toLowerCase() === normalizedNewEmail) {
    throw new AuthServiceError(
      "New email address must be different from your current email.",
      "VALIDATION_ERROR"
    );
  }

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(eq(users.email, normalizedNewEmail), ne(users.id, params.userId))
    )
    .limit(1);

  if (existing) {
    throw new AuthServiceError(
      "That email address is already associated with another account.",
      "EMAIL_EXISTS"
    );
  }

  const rawToken = generateSecureToken();
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_TTL_MS.EMAIL_CHANGE);

  await transactionDb.transaction(async (tx) => {
    await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(authTokens.userId, user.id),
          eq(authTokens.type, "EMAIL_CHANGE"),
          isNull(authTokens.usedAt)
        )
      );

    await tx.insert(authTokens).values({
      userId: user.id,
      type: "EMAIL_CHANGE",
      tokenHash,
      targetEmail: normalizedNewEmail,
      expiresAt,
    });
  });

  const confirmUrl = `${getAppUrl()}/confirm-email-change?token=${encodeURIComponent(rawToken)}`;
  const template = renderEmailChangeEmail({
    name: user.name || "Customer",
    newEmail: normalizedNewEmail,
    confirmUrl,
    expiresInMinutes: 30,
  });

  const result = await sendEmail({
    to: normalizedNewEmail,
    recipientId: user.id,
    template: "EMAIL_CHANGE_CONFIRMATION",
    metadata: { requestedByUserId: user.id },
    ...template,
  });

  return { emailAccepted: result.accepted, targetEmail: normalizedNewEmail };
}

/**
 * Confirms an email change token, updates the user's verified email,
 * invalidates active sessions, and notifies the previous email address.
 */
export async function confirmEmailChangeByToken(rawToken: string): Promise<
  | { ok: true; newEmail: string }
  | { ok: false; reason: TokenValidationFailureReason; message: string }
> {
  if (!rawToken || rawToken.length < 10) {
    return {
      ok: false,
      reason: "INVALID",
      message: "This email confirmation link is invalid.",
    };
  }

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const outcome = await transactionDb.transaction(async (tx) => {
    const [tokenRecord] = await tx
      .select()
      .from(authTokens)
      .where(
        and(
          eq(authTokens.tokenHash, tokenHash),
          eq(authTokens.type, "EMAIL_CHANGE")
        )
      )
      .limit(1);

    if (!tokenRecord || !tokenRecord.targetEmail) {
      return {
        ok: false as const,
        reason: "INVALID" as const,
        message: "This email confirmation link is invalid.",
      };
    }

    if (tokenRecord.usedAt) {
      return {
        ok: false as const,
        reason: "ALREADY_USED" as const,
        message: "This email confirmation link has already been used.",
      };
    }

    if (tokenRecord.expiresAt <= now) {
      return {
        ok: false as const,
        reason: "EXPIRED" as const,
        message: "This email confirmation link has expired. Please request a new change from your settings.",
      };
    }

    const [conflict] = await tx
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.email, tokenRecord.targetEmail),
          ne(users.id, tokenRecord.userId)
        )
      )
      .limit(1);

    if (conflict) {
      return {
        ok: false as const,
        reason: "EMAIL_TAKEN" as const,
        message: "This email address is already in use by another account.",
      };
    }

    const [consumed] = await tx
      .update(authTokens)
      .set({ usedAt: now })
      .where(and(eq(authTokens.id, tokenRecord.id), isNull(authTokens.usedAt)))
      .returning({ id: authTokens.id });

    if (!consumed) {
      return {
        ok: false as const,
        reason: "ALREADY_USED" as const,
        message: "This email confirmation link has already been used.",
      };
    }

    const [previousUser] = await tx
      .select({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .where(eq(users.id, tokenRecord.userId))
      .limit(1);

    if (!previousUser) {
      return {
        ok: false as const,
        reason: "INVALID" as const,
        message: "Account not found.",
      };
    }

    await tx
      .update(users)
      .set({
        email: tokenRecord.targetEmail,
        emailVerified: now,
        tokenVersion: sql`${users.tokenVersion} + 1`,
        updatedAt: now,
      })
      .where(eq(users.id, tokenRecord.userId));

    return {
      ok: true as const,
      previousEmail: previousUser.email,
      userName: previousUser.name || "Customer",
      userId: previousUser.id,
      newEmail: tokenRecord.targetEmail,
    };
  });

  if (!outcome.ok) {
    return outcome;
  }

  await sendSecurityNotification({
    userId: outcome.userId,
    toEmail: outcome.previousEmail,
    name: outcome.userName,
    eventTitle: "Account email address changed",
    eventDetails: `Your Kemcare Natural account email address was updated to ${outcome.newEmail}. If you did not authorize this change, please contact support immediately.`,
  });

  return { ok: true, newEmail: outcome.newEmail };
}

/**
 * Reusable security notification dispatcher respecting user security-alert preferences.
 */
export async function sendSecurityNotification(params: {
  userId: string;
  toEmail: string;
  name: string;
  eventTitle: string;
  eventDetails: string;
  actionLabel?: string;
  actionUrl?: string;
}) {
  const [prefs] = await db
    .select({ securityAlerts: emailNotificationPreferences.securityAlerts })
    .from(emailNotificationPreferences)
    .where(eq(emailNotificationPreferences.userId, params.userId))
    .limit(1);

  if (prefs && !prefs.securityAlerts) {
    return { accepted: false, skipped: true };
  }

  const template = renderSecurityNotificationEmail({
    name: params.name,
    eventTitle: params.eventTitle,
    eventDetails: params.eventDetails,
    actionLabel: params.actionLabel,
    actionUrl: params.actionUrl,
  });

  return sendEmail({
    to: params.toEmail,
    recipientId: params.userId,
    template: "SECURITY_NOTIFICATION",
    ...template,
  });
}

export async function getEmailPreferences(userId: string) {
  const [prefs] = await db
    .select()
    .from(emailNotificationPreferences)
    .where(eq(emailNotificationPreferences.userId, userId))
    .limit(1);

  if (prefs) return prefs;

  const [created] = await db
    .insert(emailNotificationPreferences)
    .values({
      userId,
      securityAlerts: true,
      accountUpdates: true,
      marketingEmails: false,
    })
    .onConflictDoNothing()
    .returning();

  return (
    created ?? {
      userId,
      securityAlerts: true,
      accountUpdates: true,
      marketingEmails: false,
      updatedAt: new Date(),
    }
  );
}

export async function updateEmailPreferences(
  userId: string,
  input: {
    securityAlerts: boolean;
    accountUpdates: boolean;
    marketingEmails: boolean;
  }
) {
  const now = new Date();
  const [updated] = await db
    .insert(emailNotificationPreferences)
    .values({
      userId,
      securityAlerts: input.securityAlerts,
      accountUpdates: input.accountUpdates,
      marketingEmails: input.marketingEmails,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: emailNotificationPreferences.userId,
      set: {
        securityAlerts: input.securityAlerts,
        accountUpdates: input.accountUpdates,
        marketingEmails: input.marketingEmails,
        updatedAt: now,
      },
    })
    .returning();

  return updated;
}
