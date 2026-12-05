"use server";

import { randomUUID } from "node:crypto";
import { db } from "@/db";
import {
  products,
  productImages,
  productCategories,
  categories,
  inventory,
} from "@/db/schema";
import { eq, desc, and, ilike, or } from "drizzle-orm";
import { requireAdmin } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import type { BatchItem } from "drizzle-orm/batch";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getAllProductsAdmin(opts?: {
  search?: string;
  status?: string;
  limit?: number;
  offset?: number;
}) {
  await requireAdmin();

  const conditions = [];

  if (opts?.status === "PUBLISHED") {
    conditions.push(eq(products.isPublished, true));
  } else if (opts?.status === "DRAFT") {
    conditions.push(eq(products.isPublished, false));
  }

  if (opts?.search) {
    const q = `%${opts.search}%`;
    conditions.push(
      or(ilike(products.name, q), ilike(products.sku, q))!
    );
  }

  return db.query.products.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    with: {
      images: {
        orderBy: (img, { asc }) => [asc(img.displayOrder)],
        limit: 1,
      },
      inventory: true,
      productCategories: {
        with: { category: true },
      },
    },
    orderBy: [desc(products.createdAt)],
    limit: opts?.limit ?? 100,
    offset: opts?.offset ?? 0,
  });
}

export interface CreateProductInput {
  name: string;
  sku: string;
  categoryId?: string;
  shortDescription?: string;
  description?: string;
  ingredients?: string;
  directions?: string;
  benefits?: string;
  basePrice: number; // Kobo
  salePrice?: number | null; // Kobo
  costPrice?: number | null; // Kobo
  isPublished: boolean;
  isFeatured: boolean;
  imageUrl?: string;
  imageUrls?: string[];
  initialStock: number;
  lowStockThreshold: number;
  metaTitle?: string;
  metaDescription?: string;
}

export async function createProduct(input: CreateProductInput): Promise<{
  success: boolean;
  productId?: string;
  error?: string;
}> {
  await requireAdmin();

  try {
    const slug = slugify(input.name);
    const productId = randomUUID();
    const statements: [BatchItem<"pg">, ...BatchItem<"pg">[]] = [
      db.insert(products).values({
        id: productId,
        name: input.name,
        slug,
        sku: input.sku,
        shortDescription: input.shortDescription ?? null,
        description: input.description ?? null,
        ingredients: input.ingredients ?? null,
        directions: input.directions ?? null,
        benefits: input.benefits ?? null,
        basePrice: input.basePrice,
        salePrice: input.salePrice ?? null,
        costPrice: input.costPrice ?? null,
        isPublished: input.isPublished,
        isFeatured: input.isFeatured,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
      }),
    ];

    if (input.categoryId) {
      statements.push(
        db.insert(productCategories).values({
          productId,
          categoryId: input.categoryId,
        })
      );
    }

    const imageUrls = input.imageUrls ?? (input.imageUrl ? [input.imageUrl] : []);
    if (imageUrls.length > 0) {
      statements.push(
        db.insert(productImages).values(
          imageUrls.map((url, displayOrder) => ({
            productId,
            url,
            altText: input.name,
            displayOrder,
            isPrimary: displayOrder === 0,
          }))
        )
      );
    }

    statements.push(
      db.insert(inventory).values({
        productId,
        physicalStock: input.initialStock,
        availableQuantity: input.initialStock,
        reservedQuantity: 0,
        soldQuantity: 0,
        returnedQuantity: 0,
        lowStockThreshold: input.lowStockThreshold,
      })
    );

    await db.batch(statements);

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");

    return { success: true, productId };
  } catch (err) {
    console.error("createProduct error:", err);
    const msg = err instanceof Error ? err.message : "Unknown error";
    if (msg.includes("unique")) {
      return { success: false, error: "A product with that name or SKU already exists." };
    }
    return { success: false, error: "Failed to create product. Please try again." };
  }
}

export async function getProductByIdAdmin(productId: string) {
  await requireAdmin();

  return db.query.products.findFirst({
    where: eq(products.id, productId),
    with: {
      images: {
        orderBy: (img, { asc }) => [asc(img.displayOrder)],
      },
      inventory: true,
      productCategories: {
        with: { category: true },
      },
    },
  });
}

export async function updateProduct(
  productId: string,
  input: Partial<CreateProductInput>
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  try {
    const statements: [BatchItem<"pg">, ...BatchItem<"pg">[]] = [
      db
        .update(products)
        .set({
          ...(input.name && {
            name: input.name,
            slug: slugify(input.name),
          }),
          ...(input.sku && { sku: input.sku }),
          ...(input.shortDescription !== undefined && {
            shortDescription: input.shortDescription,
          }),
          ...(input.description !== undefined && {
            description: input.description,
          }),
          ...(input.ingredients !== undefined && {
            ingredients: input.ingredients,
          }),
          ...(input.directions !== undefined && {
            directions: input.directions,
          }),
          ...(input.benefits !== undefined && { benefits: input.benefits }),
          ...(input.basePrice !== undefined && { basePrice: input.basePrice }),
          ...(input.salePrice !== undefined && {
            salePrice: input.salePrice,
          }),
          ...(input.costPrice !== undefined && {
            costPrice: input.costPrice,
          }),
          ...(input.isPublished !== undefined && {
            isPublished: input.isPublished,
          }),
          ...(input.isFeatured !== undefined && {
            isFeatured: input.isFeatured,
          }),
          ...(input.metaTitle !== undefined && { metaTitle: input.metaTitle }),
          ...(input.metaDescription !== undefined && {
            metaDescription: input.metaDescription,
          }),
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId)),
    ];

    if (input.categoryId !== undefined) {
      statements.push(
        db
          .delete(productCategories)
          .where(eq(productCategories.productId, productId))
      );
      if (input.categoryId) {
        statements.push(
          db.insert(productCategories).values({
            productId,
            categoryId: input.categoryId,
          })
        );
      }
    }

    if (input.imageUrls !== undefined) {
      statements.push(
        db.delete(productImages).where(eq(productImages.productId, productId))
      );
      if (input.imageUrls.length > 0) {
        statements.push(
          db.insert(productImages).values(
            input.imageUrls.map((url, displayOrder) => ({
              productId,
              url,
              altText: input.name ?? "Product image",
              displayOrder,
              isPrimary: displayOrder === 0,
            }))
          )
        );
      }
    } else if (input.imageUrl !== undefined && input.imageUrl) {
      const [existingImage] = await db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, productId))
        .orderBy(productImages.displayOrder)
        .limit(1);

      if (existingImage) {
        statements.push(
          db
            .update(productImages)
            .set({
              url: input.imageUrl,
              altText: input.name || existingImage.altText,
            })
            .where(eq(productImages.id, existingImage.id))
        );
      } else {
        statements.push(
          db.insert(productImages).values({
            productId,
            url: input.imageUrl,
            altText: input.name ?? "Product image",
            displayOrder: 0,
            isPrimary: true,
          })
        );
      }
    }

    if (
      input.initialStock !== undefined ||
      input.lowStockThreshold !== undefined
    ) {
      statements.push(
        db
          .update(inventory)
          .set({
            ...(input.initialStock !== undefined && {
              physicalStock: input.initialStock,
              availableQuantity: input.initialStock,
            }),
            ...(input.lowStockThreshold !== undefined && {
              lowStockThreshold: input.lowStockThreshold,
            }),
            updatedAt: new Date(),
          })
          .where(eq(inventory.productId, productId))
      );
    }

    await db.batch(statements);

    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}`);
    revalidatePath("/shop");
    revalidatePath("/");

    return { success: true };
  } catch (err) {
    console.error("updateProduct error:", err);
    const msg = err instanceof Error ? err.message : "Unknown error";
    if (msg.includes("unique")) {
      return {
        success: false,
        error: "A product with that name or SKU already exists.",
      };
    }
    return { success: false, error: "Failed to update product." };
  }
}

export async function deleteProduct(
  productId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  try {
    await db.delete(products).where(eq(products.id, productId));
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error("deleteProduct error:", err);
    return {
      success: false,
      error: "Failed to delete product. It may be referenced by existing orders.",
    };
  }
}

export async function toggleProductPublished(
  productId: string,
  isPublished: boolean
): Promise<{ success: boolean }> {
  await requireAdmin();
  await db
    .update(products)
    .set({ isPublished, updatedAt: new Date() })
    .where(eq(products.id, productId));

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { success: true };
}

export async function archiveProduct(
  productId: string
): Promise<{ success: boolean }> {
  await requireAdmin();
  await db
    .update(products)
    .set({ isPublished: false, updatedAt: new Date() })
    .where(eq(products.id, productId));

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { success: true };
}

export async function toggleProductPublish(
  productId: string,
  publish: boolean
): Promise<{ success: boolean }> {
  await requireAdmin();
  await db
    .update(products)
    .set({ isPublished: publish, updatedAt: new Date() })
    .where(eq(products.id, productId));

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");
  return { success: true };
}

export async function getAllCategories() {
  return db.select().from(categories).orderBy(categories.sortOrder);
}

export async function getAllCategoriesWithCount() {
  const [cats, links] = await Promise.all([
    db.select().from(categories).orderBy(categories.sortOrder),
    db.select({ categoryId: productCategories.categoryId }).from(productCategories),
  ]);

  const counts = new Map<string, number>();
  for (const link of links) {
    counts.set(link.categoryId, (counts.get(link.categoryId) ?? 0) + 1);
  }

  return cats.map((c) => ({
    ...c,
    productsCount: counts.get(c.id) ?? 0,
  }));
}

export async function deleteCategory(
  categoryId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  try {
    await db.delete(categories).where(eq(categories.id, categoryId));
    revalidatePath("/admin/categories");
    revalidatePath("/shop");
    return { success: true };
  } catch (err) {
    console.error("deleteCategory error:", err);
    return { success: false, error: "Failed to delete category." };
  }
}

export async function createCategory(input: {
  name: string;
  description?: string;
  image?: string;
}): Promise<{ success: boolean; categoryId?: string; error?: string }> {
  await requireAdmin();

  try {
    const [cat] = await db
      .insert(categories)
      .values({
        name: input.name,
        slug: slugify(input.name),
        description: input.description ?? null,
        image: input.image ?? null,
        isPublished: true,
      })
      .returning({ id: categories.id });

    revalidatePath("/admin/categories");
    return { success: true, categoryId: cat.id };
  } catch (err) {
    console.error("createCategory error:", err);
    return { success: false, error: "Failed to create category." };
  }
}
