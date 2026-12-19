import { eq, desc, asc, and, ilike, or, inArray, ne, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  products,
  categories,
  productCategories,
  inventory,
} from "@/db/schema";

export type ProductSortOption = "newest" | "price_asc" | "price_desc";

export interface PublishedProductFilterOptions {
  featuredOnly?: boolean;
  featuredFirst?: boolean;
  categorySlug?: string;
  excludeId?: string;
  inStockOnly?: boolean;
  search?: string;
  sort?: ProductSortOption;
  limit?: number;
  offset?: number;
}

async function resolvePublishedProductConditions(
  options?: PublishedProductFilterOptions
) {
  const conditions = [eq(products.isPublished, true)];

  if (options?.featuredOnly) {
    conditions.push(eq(products.isFeatured, true));
  }

  if (options?.excludeId) {
    conditions.push(ne(products.id, options.excludeId));
  }

  if (options?.categorySlug) {
    const matchedCategories = await db
      .select({ id: categories.id })
      .from(categories)
      .where(
        and(
          eq(categories.slug, options.categorySlug),
          eq(categories.isPublished, true)
        )
      )
      .limit(1);

    if (matchedCategories.length === 0) {
      return null;
    }

    const categoryRows = await db
      .select({ productId: productCategories.productId })
      .from(productCategories)
      .where(eq(productCategories.categoryId, matchedCategories[0].id));

    if (categoryRows.length === 0) {
      return null;
    }

    conditions.push(
      inArray(
        products.id,
        categoryRows.map((row) => row.productId)
      )
    );
  }

  if (options?.inStockOnly) {
    const inStockRows = await db
      .select({ productId: inventory.productId })
      .from(inventory)
      .where(gt(inventory.availableQuantity, 0));

    if (inStockRows.length === 0) {
      return null;
    }

    conditions.push(
      inArray(
        products.id,
        inStockRows.map((row) => row.productId)
      )
    );
  }

  if (options?.search?.trim()) {
    const query = `%${options.search.trim()}%`;
    conditions.push(
      or(
        ilike(products.name, query),
        ilike(products.shortDescription, query)
      )!
    );
  }

  return conditions;
}

function resolveProductOrderBy(options?: PublishedProductFilterOptions) {
  if (options?.featuredFirst) {
    return [desc(products.isFeatured), desc(products.createdAt)];
  }

  const effectivePrice = sql<number>`COALESCE(${products.salePrice}, ${products.basePrice})`;

  switch (options?.sort) {
    case "price_asc":
      return [asc(effectivePrice), desc(products.createdAt)];
    case "price_desc":
      return [desc(effectivePrice), desc(products.createdAt)];
    default:
      return [desc(products.createdAt)];
  }
}

export async function getPublishedProducts(
  options?: PublishedProductFilterOptions
) {
  const conditions = await resolvePublishedProductConditions(options);
  if (conditions === null) {
    return [];
  }

  return db.query.products.findMany({
    where: and(...conditions),
    with: {
      images: {
        orderBy: (images, { asc: orderAsc }) => [orderAsc(images.displayOrder)],
      },
      inventory: true,
      productCategories: {
        with: {
          category: true,
        },
      },
    },
    orderBy: resolveProductOrderBy(options),
    limit: options?.limit ?? 20,
    offset: options?.offset ?? 0,
  });
}

export async function getPublishedProductsCount(
  options?: Omit<PublishedProductFilterOptions, "limit" | "offset" | "sort" | "featuredFirst">
) {
  const conditions = await resolvePublishedProductConditions(options);
  if (conditions === null) {
    return 0;
  }

  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(and(...conditions));

  return Number(row?.count ?? 0);
}

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.isPublished, true)),
    with: {
      images: {
        orderBy: (images, { asc: orderAsc }) => [orderAsc(images.displayOrder)],
      },
      variants: true,
      inventory: true,
      productCategories: {
        with: {
          category: true,
        },
      },
    },
  });
}

export async function getAllCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isPublished, true))
    .orderBy(categories.sortOrder);
}
