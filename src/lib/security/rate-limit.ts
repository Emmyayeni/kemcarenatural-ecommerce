import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimitBuckets } from "@/db/schema";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

const memoryFallback = new Map<string, { count: number; resetAt: number }>();

/**
 * Extracts a best-effort client IP from request headers.
 */
export function getClientIpFromHeaders(headerSource: Headers): string {
  const forwarded = headerSource.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headerSource.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Database-backed sliding/fixed window rate limiter suitable for serverless runtimes.
 * Falls back to an in-memory map if the database is unreachable.
 */
export async function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = new Date();
  const nextResetAt = new Date(now.getTime() + windowMs);

  try {
    const [bucket] = await db
      .insert(rateLimitBuckets)
      .values({
        key,
        count: 1,
        resetAt: nextResetAt,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: rateLimitBuckets.key,
        set: {
          count: sql`CASE WHEN ${rateLimitBuckets.resetAt} <= ${now} THEN 1 ELSE ${rateLimitBuckets.count} + 1 END`,
          resetAt: sql`CASE WHEN ${rateLimitBuckets.resetAt} <= ${now} THEN ${nextResetAt} ELSE ${rateLimitBuckets.resetAt} END`,
          updatedAt: now,
        },
      })
      .returning({
        count: rateLimitBuckets.count,
        resetAt: rateLimitBuckets.resetAt,
      });

    const allowed = bucket.count <= maxAttempts;
    return {
      allowed,
      remaining: Math.max(0, maxAttempts - bucket.count),
      resetAt: bucket.resetAt,
    };
  } catch (error) {
    console.error("Rate limit DB check failed, using memory fallback:", error);
    const nowMs = Date.now();
    const existing = memoryFallback.get(key);
    if (!existing || existing.resetAt <= nowMs) {
      memoryFallback.set(key, { count: 1, resetAt: nowMs + windowMs });
      return {
        allowed: true,
        remaining: Math.max(0, maxAttempts - 1),
        resetAt: nextResetAt,
      };
    }
    existing.count += 1;
    return {
      allowed: existing.count <= maxAttempts,
      remaining: Math.max(0, maxAttempts - existing.count),
      resetAt: new Date(existing.resetAt),
    };
  }
}
