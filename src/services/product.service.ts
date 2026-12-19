"use server";

import { randomUUID } from "node:crypto";
import { db, transactionDb } from "@/db";
import {
  products,
  productImages,
  productCategories,
  categories,
  inventory,
} from "@/db/schema";
import { eq, desc, and, ilike, or } from "drizzle-orm";
import { requireAdmin } from "@/lib/permissions";
import { slugify } from "@/lib/utils";
import { revalidatePath } from "next/cache";

async function generateUniqueProductSlug(name: string): Promise<string> {
  const baseSlug = slugify(name, 50) || "product";
  const existing = await db
    .select({ slug: products.slug })
    .from(products)
    .where(or(eq(products.slug, baseSlug), ilike(products.slug, `${baseSlug}-%`)));

  const taken = new Set(existing.map((row) => row.slug));
  if (!taken.has(baseSlug)) {
    return baseSlug;
  }

  let suffix = 2;
  while (taken.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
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
  categoryIds?: string[];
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
    const slug = await generateUniqueProductSlug(input.name);
    const productId = randomUUID();
    const imageUrls = input.imageUrls ?? (input.imageUrl ? [input.imageUrl] : []);

    await transactionDb.transaction(async (tx) => {
      await tx.insert(products).values({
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
      });

      const categoryIds = Array.from(
        new Set(
          input.categoryIds ??
            (input.categoryId ? [input.categoryId] : [])
        )
      );
      if (categoryIds.length > 0) {
        await tx.insert(productCategories).values(
          categoryIds.map((categoryId) => ({
            productId,
            categoryId,
          }))
        );
      }

      if (imageUrls.length > 0) {
        await tx.insert(productImages).values(
          imageUrls.map((url, displayOrder) => ({
            productId,
            url,
            altText: input.name,
            displayOrder,
            isPrimary: displayOrder === 0,
          }))
        );
      }

      await tx.insert(inventory).values({
        productId,
        physicalStock: input.initialStock,
        availableQuantity: input.initialStock,
        reservedQuantity: 0,
        soldQuantity: 0,
        returnedQuantity: 0,
        lowStockThreshold: input.lowStockThreshold,
      });
    });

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
    await transactionDb.transaction(async (tx) => {
      await tx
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
        .where(eq(products.id, productId));

      const categoryIds =
        input.categoryIds ??
        (input.categoryId !== undefined ? [input.categoryId] : undefined);
      if (categoryIds !== undefined) {
        await tx
          .delete(productCategories)
          .where(eq(productCategories.productId, productId));

        const uniqueCategoryIds = Array.from(new Set(categoryIds.filter(Boolean)));
        if (uniqueCategoryIds.length > 0) {
          await tx.insert(productCategories).values(
            uniqueCategoryIds.map((categoryId) => ({
              productId,
              categoryId,
            }))
          );
        }
      }

      if (input.imageUrls !== undefined) {
        await tx
          .delete(productImages)
          .where(eq(productImages.productId, productId));
        if (input.imageUrls.length > 0) {
          await tx.insert(productImages).values(
            input.imageUrls.map((url, displayOrder) => ({
              productId,
              url,
              altText: input.name ?? "Product image",
              displayOrder,
              isPrimary: displayOrder === 0,
            }))
          );
        }
      } else if (input.imageUrl !== undefined && input.imageUrl) {
        const [existingImage] = await tx
          .select()
          .from(productImages)
          .where(eq(productImages.productId, productId))
          .orderBy(productImages.displayOrder)
          .limit(1);

        if (existingImage) {
          await tx
            .update(productImages)
            .set({
              url: input.imageUrl,
              altText: input.name || existingImage.altText,
            })
            .where(eq(productImages.id, existingImage.id));
        } else {
          await tx.insert(productImages).values({
            productId,
            url: input.imageUrl,
            altText: input.name ?? "Product image",
            displayOrder: 0,
            isPrimary: true,
          });
        }
      }

      if (
        input.initialStock !== undefined ||
        input.lowStockThreshold !== undefined
      ) {
        await tx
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
          .where(eq(inventory.productId, productId));
      }
    });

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
