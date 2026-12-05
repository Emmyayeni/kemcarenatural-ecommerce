"use server";

import { db } from "@/db";
import { articles, articleCategories } from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/permissions";
import { revalidatePath } from "next/cache";

function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function estimateReadingTime(content: string): number {
  const wpm = 200;
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / wpm));
}

export interface CreateArticleInput {
  title: string;
  excerpt?: string;
  content: string;
  featuredImage?: string;
  categoryId?: string | null;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  scheduledFor?: Date;
  metaTitle?: string;
  metaDescription?: string;
}

export async function getAllArticlesAdmin() {
  await requireAdmin();

  return db.query.articles.findMany({
    orderBy: [desc(articles.createdAt)],
    with: {
      category: true,
      author: {
        columns: { id: true, name: true, email: true },
      },
    },
  });
}

export async function getArticleByIdAdmin(articleId: string) {
  await requireAdmin();

  return db.query.articles.findFirst({
    where: eq(articles.id, articleId),
    with: {
      category: true,
      author: {
        columns: { id: true, name: true, email: true },
      },
    },
  });
}

export async function getAllArticleCategoriesAdmin() {
  await requireAdmin();
  return db
    .select()
    .from(articleCategories)
    .orderBy(asc(articleCategories.name));
}

export async function createArticle(
  input: CreateArticleInput
): Promise<{ success: boolean; articleId?: string; slug?: string; error?: string }> {
  const admin = await requireAdmin();

  try {
    const slug = slugify(input.title);
    const readingTime = estimateReadingTime(input.content);

    const [article] = await db
      .insert(articles)
      .values({
        title: input.title,
        slug,
        excerpt: input.excerpt ?? null,
        content: input.content,
        featuredImage: input.featuredImage ?? null,
        categoryId: input.categoryId ?? null,
        authorId: admin.id,
        status: input.status,
        publishedAt:
          input.status === "PUBLISHED"
            ? new Date()
            : input.scheduledFor ?? null,
        scheduledFor: input.scheduledFor ?? null,
        readingTimeMinutes: readingTime,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
      })
      .returning({ id: articles.id, slug: articles.slug });

    revalidatePath("/admin/blog");
    revalidatePath("/journal");
    revalidatePath("/");

    return { success: true, articleId: article.id, slug: article.slug };
  } catch (err) {
    console.error("createArticle error:", err);
    const msg = err instanceof Error ? err.message : "Unknown error";
    if (msg.includes("unique")) {
      return { success: false, error: "An article with that title already exists." };
    }
    return { success: false, error: "Failed to create article. Please try again." };
  }
}

export async function updateArticle(
  articleId: string,
  input: Partial<CreateArticleInput>
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  try {
    await db
      .update(articles)
      .set({
        ...(input.title && {
          title: input.title,
          slug: slugify(input.title),
        }),
        ...(input.excerpt !== undefined && { excerpt: input.excerpt }),
        ...(input.content !== undefined && {
          content: input.content,
          readingTimeMinutes: estimateReadingTime(input.content),
        }),
        ...(input.featuredImage !== undefined && {
          featuredImage: input.featuredImage,
        }),
        ...(input.categoryId !== undefined && {
          categoryId: input.categoryId,
        }),
        ...(input.status && {
          status: input.status,
          publishedAt:
            input.status === "PUBLISHED"
              ? new Date()
              : input.scheduledFor ?? null,
        }),
        ...(input.scheduledFor !== undefined && {
          scheduledFor: input.scheduledFor,
        }),
        ...(input.metaTitle !== undefined && { metaTitle: input.metaTitle }),
        ...(input.metaDescription !== undefined && {
          metaDescription: input.metaDescription,
        }),
        updatedAt: new Date(),
      })
      .where(eq(articles.id, articleId));

    revalidatePath("/admin/blog");
    revalidatePath(`/admin/blog/${articleId}`);
    revalidatePath("/journal");
    revalidatePath("/");

    return { success: true };
  } catch (err) {
    console.error("updateArticle error:", err);
    const msg = err instanceof Error ? err.message : "Unknown error";
    if (msg.includes("unique")) {
      return { success: false, error: "An article with that title already exists." };
    }
    return { success: false, error: "Failed to update article." };
  }
}

export async function publishArticle(
  articleId: string
): Promise<{ success: boolean }> {
  await requireAdmin();

  await db
    .update(articles)
    .set({
      status: "PUBLISHED",
      publishedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(articles.id, articleId));

  revalidatePath("/admin/blog");
  revalidatePath("/journal");
  revalidatePath("/");
  return { success: true };
}

export async function unpublishArticle(
  articleId: string
): Promise<{ success: boolean }> {
  await requireAdmin();

  await db
    .update(articles)
    .set({ status: "DRAFT", updatedAt: new Date() })
    .where(eq(articles.id, articleId));

  revalidatePath("/admin/blog");
  revalidatePath("/journal");
  revalidatePath("/");
  return { success: true };
}

export async function deleteArticle(
  articleId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  try {
    await db.delete(articles).where(eq(articles.id, articleId));
    revalidatePath("/admin/blog");
    revalidatePath("/journal");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error("deleteArticle error:", err);
    return { success: false, error: "Failed to delete article." };
  }
}
