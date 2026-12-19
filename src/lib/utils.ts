import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amountInKoboOrMinor: number, currency = "NGN"): string {
  const amount = amountInKoboOrMinor / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Generates a clean, concise URL slug from a product or article title.
 * - Uses the leading title phrase before separators like " - ", " – ", " | ", or ": " when long
 * - Truncates cleanly at a word boundary to stay within `maxLength` (default 50 chars)
 */
export function slugify(text: string, maxLength = 50): string {
  const trimmed = text.trim();
  const primary = trimmed.split(/\s*(?:\||–|—|:\s|\s-\s)\s*/)[0] || trimmed;

  const toSlug = (input: string) =>
    input
      .toLowerCase()
      .replace(/['’"]/g, "")
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

  let slug = toSlug(primary);
  if (!slug || slug.length < 3) {
    slug = toSlug(trimmed);
  }

  if (slug.length <= maxLength) {
    return slug;
  }

  const truncated = slug.slice(0, maxLength);
  const lastHyphen = truncated.lastIndexOf("-");
  const clean = lastHyphen >= 12 ? truncated.slice(0, lastHyphen) : truncated;
  return clean.replace(/^-+|-+$/g, "");
}
