import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { products } from "../src/db/schema";
import { slugify } from "../src/lib/utils";

const MAX_SLUG_LENGTH = 50;
const isDryRun = process.argv.includes("--dry-run");

async function main() {
  const rows = await db
    .select({ id: products.id, name: products.name, slug: products.slug })
    .from(products);

  const taken = new Set<string>(rows.map((r) => r.slug));
  const candidates = rows.filter((r) => r.slug.length > MAX_SLUG_LENGTH);

  console.log(
    `Found ${rows.length} product(s); ${candidates.length} slug(s) exceed ${MAX_SLUG_LENGTH} chars.`
  );

  let updatedCount = 0;

  for (const row of candidates) {
    taken.delete(row.slug);
    const base = slugify(row.name, MAX_SLUG_LENGTH) || slugify(row.slug, MAX_SLUG_LENGTH) || "product";

    let nextSlug = base;
    let suffix = 2;
    while (taken.has(nextSlug)) {
      nextSlug = `${base}-${suffix}`;
      suffix += 1;
    }

    taken.add(nextSlug);

    if (nextSlug === row.slug) {
      continue;
    }

    console.log(
      `${isDryRun ? "[DRY RUN] " : ""}${row.slug} (${row.slug.length}) -> ${nextSlug} (${nextSlug.length})`
    );

    if (!isDryRun) {
      await db
        .update(products)
        .set({ slug: nextSlug, updatedAt: new Date() })
        .where(eq(products.id, row.id));
      updatedCount += 1;
    }
  }

  console.log(
    isDryRun
      ? `Dry run complete. Re-run without --dry-run to apply changes.`
      : `Done. Updated ${updatedCount} product slug(s).`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to shorten product slugs:", err);
  process.exit(1);
});
