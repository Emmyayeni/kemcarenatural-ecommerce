import { eq, desc, and } from "drizzle-orm";
import { db } from "@/db";
import { articles, articleCategories } from "@/db/schema";

export async function getPublishedArticles(limit = 10, offset = 0) {
  try {
    return await db.query.articles.findMany({
      where: eq(articles.status, "PUBLISHED"),
      with: {
        category: true,
        author: true,
      },
      orderBy: [desc(articles.publishedAt)],
      limit,
      offset,
    });
  } catch (error) {
    console.error("Error fetching published articles:", error);
    return [];
  }
}

export async function getArticleBySlug(slug: string) {
  try {
    return await db.query.articles.findFirst({
      where: and(eq(articles.slug, slug), eq(articles.status, "PUBLISHED")),
      with: {
        category: true,
        author: true,
      },
    });
  } catch (error) {
    console.error("Error fetching article by slug:", error);
    return null;
  }
}

export async function getArticleCategories() {
  try {
    return await db.select().from(articleCategories);
  } catch (error) {
    console.error("Error fetching article categories:", error);
    return [];
  }
}
