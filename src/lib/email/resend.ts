import { Resend } from "resend";
import { db } from "@/db";
import { emailDeliveryLogs, notifications } from "@/db/schema";
import { eq } from "drizzle-orm";

export type EmailTemplateKey =
  | "EMAIL_VERIFICATION"
  | "WELCOME"
  | "PASSWORD_RESET"
  | "PASSWORD_CHANGED"
  | "EMAIL_CHANGE_CONFIRMATION"
  | "SECURITY_NOTIFICATION";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  template: EmailTemplateKey;
  recipientId?: string | null;
  metadata?: Record<string, unknown>;
}

export interface SendEmailResult {
  accepted: boolean;
  providerMessageId?: string;
  error?: string;
}

const MAX_RETRIES = 2;
const RETRY_BASE_DELAY_MS = 400;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(statusCode?: number | null, message?: string): boolean {
  if (statusCode === 429 || (statusCode && statusCode >= 500)) {
    return true;
  }
  const lower = (message || "").toLowerCase();
  return (
    lower.includes("rate limit") ||
    lower.includes("timeout") ||
    lower.includes("network") ||
    lower.includes("temporarily unavailable")
  );
}

/**
 * Centralized server-side email service backed by the official Resend SDK.
 * Distinguishes API acceptance ("ACCEPTED") from confirmed delivery ("DELIVERED")
 * and records every attempt in `notifications` and `email_delivery_logs`.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  let notificationId: string | null = null;
  try {
    const [created] = await db
      .insert(notifications)
      .values({
        recipientId: input.recipientId ?? null,
        recipientEmail: input.to,
        title: input.subject,
        body: input.text,
        channel: "EMAIL",
        status: "PENDING",
        metadata: {
          template: input.template,
          ...(input.metadata ?? {}),
        },
      })
      .returning({ id: notifications.id });
    notificationId = created?.id ?? null;
  } catch (dbErr) {
    console.error("Failed to create notification record:", dbErr);
  }

  if (!apiKey || !from) {
    const errorMsg = "Email service is not configured (missing RESEND_API_KEY or EMAIL_FROM).";
    console.error(errorMsg);
    await recordEmailOutcome({
      notificationId,
      to: input.to,
      subject: input.subject,
      template: input.template,
      status: "FAILED",
      error: errorMsg,
    });
    return { accepted: false, error: errorMsg };
  }

  const resend = new Resend(apiKey);
  let lastError = "Email delivery failed.";

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await resend.emails.send({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      });

      if (!response.error && response.data?.id) {
        const messageId = response.data.id;
        await recordEmailOutcome({
          notificationId,
          to: input.to,
          subject: input.subject,
          template: input.template,
          status: "ACCEPTED",
          providerMessageId: messageId,
        });
        return { accepted: true, providerMessageId: messageId };
      }

      const errObj = response.error as
        | { message?: string; statusCode?: number }
        | null
        | undefined;
      lastError = errObj?.message || "Resend API rejected the email request.";

      if (
        attempt < MAX_RETRIES &&
        isRetryableError(errObj?.statusCode, lastError)
      ) {
        await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
        continue;
      }
      break;
    } catch (err) {
      lastError =
        err instanceof Error ? err.message : "Unexpected Resend transport error.";
      if (attempt < MAX_RETRIES && isRetryableError(undefined, lastError)) {
        await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
        continue;
      }
      break;
    }
  }

  console.error(`Resend email send failed [${input.template}]:`, lastError);
  await recordEmailOutcome({
    notificationId,
    to: input.to,
    subject: input.subject,
    template: input.template,
    status: "FAILED",
    error: lastError,
  });

  return { accepted: false, error: lastError };
}

async function recordEmailOutcome(params: {
  notificationId: string | null;
  to: string;
  subject: string;
  template: EmailTemplateKey;
  status: "ACCEPTED" | "FAILED";
  providerMessageId?: string;
  error?: string;
}) {
  try {
    if (params.notificationId) {
      await db
        .update(notifications)
        .set({
          status: params.status,
          errorDetails: params.error ?? null,
          sentAt: params.status === "ACCEPTED" ? new Date() : null,
        })
        .where(eq(notifications.id, params.notificationId));
    }

    await db.insert(emailDeliveryLogs).values({
      notificationId: params.notificationId,
      recipientEmail: params.to,
      subject: params.subject,
      template: params.template,
      provider: "RESEND",
      providerMessageId: params.providerMessageId ?? null,
      status: params.status,
      error: params.error ?? null,
    });
  } catch (logErr) {
    console.error("Failed to record email delivery log:", logErr);
  }
}
