import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPublishedProducts } from "@/repositories/product.repository";
import { getPublishedArticles } from "@/repositories/article.repository";
import { PLACEHOLDER_PRODUCTS, PLACEHOLDER_ARTICLES } from "@/config/brand-assets";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://kemcarenatural.com";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/shop",
    "/about",
    "/journal",
    "/contact",
    "/faq",
    "/shipping-policy",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/shop" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/shop" ? 0.9 : 0.7,
  }));

  let products: Array<{ slug: string; updatedAt?: Date | null }> = [];
  let articles: Array<{ slug: string; publishedAt?: Date | null }> = [];

  try {
    [products, articles] = await Promise.all([
      getPublishedProducts({ limit: 100 }),
      getPublishedArticles(100),
    ]);
  } catch (error) {
    console.error("Failed to load sitemap records:", error);
  }

  const productEntries: MetadataRoute.Sitemap = (
    products.length > 0 ? products : PLACEHOLDER_PRODUCTS
  ).map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: (p as { updatedAt?: Date | null }).updatedAt || new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const articleEntries: MetadataRoute.Sitemap = (
    articles.length > 0 ? articles : PLACEHOLDER_ARTICLES
  ).map((a) => ({
    url: `${baseUrl}/journal/${a.slug}`,
    lastModified: a.publishedAt || new Date(),
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  return [...staticRoutes, ...productEntries, ...articleEntries];
}
