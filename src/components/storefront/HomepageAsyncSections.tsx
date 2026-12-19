import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { getPublishedProducts } from "@/repositories/product.repository";
import { getPublishedArticles } from "@/repositories/article.repository";
import { ProductCard } from "@/components/product/ProductCard";
import { FadeIn } from "@/components/ui/motion";
import {
  BRAND_IMAGES,
  PLACEHOLDER_ARTICLES,
  PLACEHOLDER_PRODUCTS,
} from "@/config/brand-assets";
import { ArrowRight } from "lucide-react";

type HomepageArticle =
  | Awaited<ReturnType<typeof getPublishedArticles>>[number]
  | (typeof PLACEHOLDER_ARTICLES)[number];

export function FeaturedProductsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-light-border/50 bg-white shadow-2xs"
        >
          <div className="aspect-square w-full animate-pulse bg-sage/50" />
          <div className="space-y-2.5 p-4">
            <div className="h-2.5 w-20 animate-pulse rounded-full bg-sage/60" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-sage/70" />
            <div className="h-4 w-24 animate-pulse rounded-full bg-sage/60" />
            <div className="mt-2 h-9 w-full animate-pulse rounded-full bg-sage/55" />
          </div>
        </div>
      ))}
    </div>
  );
}

export async function FeaturedProductsGrid() {
  await connection();

  let homepageProducts: Awaited<ReturnType<typeof getPublishedProducts>> = [];

  try {
    homepageProducts = await getPublishedProducts({
      limit: 4,
      featuredFirst: true,
    });
  } catch (error) {
    console.error("Error loading homepage products:", error);
  }

  if (homepageProducts.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {PLACEHOLDER_PRODUCTS.slice(0, 4).map((product, idx) => (
          <FadeIn key={product.id} delay={idx * 0.05} className="h-full">
            <ProductCard
              id={product.id}
              name={product.name}
              slug={product.slug}
              categoryName={product.category}
              basePrice={product.basePrice}
              salePrice={product.salePrice}
              imageUrl={product.imageUrl}
              stock={product.stock}
              isAvailable={product.stock > 0}
            />
          </FadeIn>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {homepageProducts.map((product, idx) => {
        const img = product.images[0]?.url;
        const secondaryImg = product.images[1]?.url;
        const cat = product.productCategories[0]?.category?.name;
        const stockVal = product.inventory?.availableQuantity ?? 0;

        return (
          <FadeIn key={product.id} delay={idx * 0.05} className="h-full">
            <ProductCard
              id={product.id}
              name={product.name}
              slug={product.slug}
              categoryName={cat}
              basePrice={product.basePrice}
              salePrice={product.salePrice}
              imageUrl={img}
              secondaryImageUrl={secondaryImg}
              stock={stockVal}
              isAvailable={stockVal > 0}
            />
          </FadeIn>
        );
      })}
    </div>
  );
}

export function JournalArticlesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-xl border border-light-border/60 bg-white"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-sage/50" />
          <div className="space-y-3 p-6">
            <div className="h-5 w-4/5 animate-pulse rounded-full bg-sage/70" />
            <div className="h-3.5 w-full animate-pulse rounded-full bg-sage/50" />
            <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-sage/45" />
          </div>
        </div>
      ))}
    </div>
  );
}

export async function JournalArticlesGrid() {
  await connection();

  let journalArticles: HomepageArticle[] = [];

  try {
    journalArticles = await getPublishedArticles(3);
  } catch (error) {
    console.error("Error loading homepage journal articles:", error);
  }

  if (journalArticles.length === 0) {
    journalArticles = PLACEHOLDER_ARTICLES;
  }

  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {journalArticles.slice(0, 3).map((article, idx) => {
        const img = article.featuredImage || BRAND_IMAGES.products.herbalTea;
        const formattedDate = article.publishedAt
          ? new Date(article.publishedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
              year: "numeric",
            })
          : "Nov 18, 2026";

        return (
          <FadeIn key={article.id} delay={idx * 0.06} className="h-full">
            <Link
              href={`/journal/${article.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-light-border/60 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-forest/25 hover:shadow-lg hover:shadow-charcoal/5"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-sage/40">
                <Image
                  src={img}
                  alt={article.title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 bottom-3 rounded-full bg-forest/90 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                  {formattedDate}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-base sm:text-lg font-semibold text-charcoal group-hover:text-forest transition-colors line-clamp-2 font-heading leading-snug">
                    {article.title}
                  </h3>
                  {article.excerpt && (
                    <p className="text-xs sm:text-sm text-muted-grey line-clamp-2 leading-relaxed">
                      {article.excerpt}
                    </p>
                  )}
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                  <span>Read Essay</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </FadeIn>
        );
      })}
    </div>
  );
}
