import { eq, desc, and, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import {
  products,
  categories,
} from "@/db/schema";

export async function getPublishedProducts(options?: {
  featuredOnly?: boolean;
  featuredFirst?: boolean;
  categorySlug?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions = [eq(products.isPublished, true)];

  if (options?.featuredOnly) {
    conditions.push(eq(products.isFeatured, true));
  }

  if (options?.search) {
    const query = `%${options.search}%`;
    conditions.push(
      or(
        ilike(products.name, query),
        ilike(products.shortDescription, query)
      )!
    );
  }

  return db.query.products.findMany({
    where: and(...conditions),
    with: {
      images: {
        orderBy: (images, { asc }) => [asc(images.displayOrder)],
      },
      inventory: true,
      productCategories: {
        with: {
          category: true,
        },
      },
    },
    orderBy: options?.featuredFirst
      ? [desc(products.isFeatured), desc(products.createdAt)]
      : [desc(products.createdAt)],
    limit: options?.limit ?? 20,
    offset: options?.offset ?? 0,
  });
}

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.isPublished, true)),
    with: {
      images: {
        orderBy: (images, { asc }) => [asc(images.displayOrder)],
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
