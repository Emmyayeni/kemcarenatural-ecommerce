import { createHash, randomBytes } from "node:crypto";

export const TOKEN_TTL_MS = {
  EMAIL_VERIFICATION: 24 * 60 * 60 * 1000, // 24 hours
  PASSWORD_RESET: 20 * 60 * 1000, // 20 minutes
  EMAIL_CHANGE: 30 * 60 * 1000, // 30 minutes
} as const;

/**
 * Generates a cryptographically secure URL-safe random token (256-bit entropy).
 * Never store or log the returned raw token.
 */
export function generateSecureToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Computes a deterministic SHA-256 hex digest of a raw token for database storage.
 */
export function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

/**
 * Resolves the canonical application base URL without a trailing slash.
 */
export function getAppUrl(): string {
  const candidate =
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";

  return candidate.replace(/\/+$/, "");
}

/**
 * Ensures a redirect path is a safe same-origin relative URL.
 */
export function isSafeRedirect(target: string | null | undefined): target is string {
  if (!target) return false;
  return target.startsWith("/") && !target.startsWith("//") && !target.startsWith("/\\");
}
