import Link from "next/link";
import Image from "next/image";
import { getPublishedArticles, getArticleCategories } from "@/repositories/article.repository";
import { FadeIn } from "@/components/ui/motion";
import { Clock, BookOpen, ArrowRight } from "lucide-react";

export const instant = false;

export const metadata = {
  title: "The Kemcare Journal",
  description:
    "Essays on botanical wellness, Nigerian herbal traditions, and intentional daily rituals.",
};

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params.category;

  let articlesList: any[] = await getPublishedArticles(20);
  const categoriesList = await getArticleCategories().catch(() => []);

  // Fallback demo articles if database is empty
  if (articlesList.length === 0) {
    articlesList = [
      {
        id: "art-1",
        title:
          "The Ancient Power of Moringa: Nigeria's Green Miracle for Modern Vitality",
        slug: "ancient-power-of-moringa",
        excerpt:
          "Explore the rich bio-active profile of Moringa Oleifera and how incorporating this nutrient-dense tree into your daily rituals cultivates lasting resilience.",
        readingTimeMinutes: 4,
        publishedAt: new Date("2026-11-18"),
        featuredImage:
          "/images/moringa-powder.jpg",
        category: { name: "Herbal Wisdom", slug: "herbal-wisdom" },
        author: { name: "Kemcare Natural" },
      },
      {
        id: "art-2",
        title: "Cold-Pressed Neem Oil: Ancient Apothecary for Troubled Skin",
        slug: "cold-pressed-neem-oil-benefits",
        excerpt:
          "How this distinct, nutrient-heavy oil combats microbial imbalances and promotes cellular repair when used with intention.",
        readingTimeMinutes: 5,
        publishedAt: new Date("2026-11-12"),
        featuredImage:
          "/images/neem-oil.jpg",
        category: { name: "Natural Ingredients", slug: "natural-ingredients" },
        author: { name: "Kemcare Natural" },
      },
    ];
  }

  const filteredArticles = activeCategory
    ? articlesList.filter((a) => a.category?.slug === activeCategory)
    : articlesList;

  const featured = filteredArticles[0];
  const rest = filteredArticles.slice(1);

  return (
    <div className="bg-ivory min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24 sm:px-6 lg:px-8">
        {/* Journal Magazine Header */}
        <FadeIn className="max-w-2xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
              The Kemcare Journal
            </span>
            <span className="h-[1px] w-10 bg-gold/40" />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl lg:text-6xl font-heading leading-[1.06]">
            Essays on Botanical{" "}
            <span className="font-serif italic font-normal text-forest">
              Wellness.
            </span>
          </h1>
          <p className="text-base text-muted-grey leading-relaxed">
            Thoughtful reflections, botanical monographs, and traditional
            Nigerian wellness wisdom for intentional everyday living.
          </p>
        </FadeIn>

        {/* Category Filter Pills */}
        {categoriesList.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <Link
              href="/journal"
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                !activeCategory
                  ? "bg-forest text-white"
                  : "bg-white text-charcoal border border-light-border hover:bg-sage/60"
              }`}
            >
              All Essays
            </Link>
            {categoriesList.map((cat: any) => (
              <Link
                key={cat.id}
                href={`/journal?category=${cat.slug}`}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  activeCategory === cat.slug
                    ? "bg-forest text-white"
                    : "bg-white text-charcoal border border-light-border hover:bg-sage/60"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {/* Featured Editorial Post */}
        {featured && (
          <FadeIn delay={0.08} className="mt-12">
            <div className="group overflow-hidden rounded-3xl border border-light-border bg-white shadow-xs transition-all duration-300 hover:border-forest/25 hover:shadow-lg hover:shadow-charcoal/5">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <Link
                  href={`/journal/${featured.slug}`}
                  className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[420px] relative overflow-hidden bg-sage/30"
                >
                  {featured.featuredImage && (
                    <Image
                      src={featured.featuredImage}
                      alt={featured.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      priority
                    />
                  )}
                </Link>

                <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="inline-block rounded-full bg-sage px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest">
                      {featured.category?.name || "Featured Essay"}
                    </span>

                    <h2 className="text-2xl sm:text-3xl font-semibold text-charcoal font-heading leading-tight group-hover:text-forest transition-colors">
                      <Link href={`/journal/${featured.slug}`}>
                        {featured.title}
                      </Link>
                    </h2>

                    <p className="text-sm sm:text-base text-muted-grey leading-relaxed">
                      {featured.excerpt}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-light-border pt-6">
                    <div className="flex items-center gap-2 text-xs text-muted-grey">
                      <Clock className="h-3.5 w-3.5 text-gold" />
                      <span>{featured.readingTimeMinutes} min read</span>
                    </div>

                    <Link
                      href={`/journal/${featured.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
                    >
                      <span>Read essay</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        )}

        {/* More Articles Grid */}
        {rest.length > 0 && (
          <div className="mt-20 space-y-8">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold text-charcoal font-heading">
                Recent Publications
              </h2>
              <span className="h-[1px] flex-1 bg-light-border" />
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article, idx) => (
                <FadeIn key={article.id} delay={idx * 0.06}>
                  <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-light-border bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-forest/25 hover:shadow-lg hover:shadow-charcoal/5">
                    <Link
                      href={`/journal/${article.slug}`}
                      className="aspect-[16/10] overflow-hidden bg-sage/30 relative"
                    >
                      {article.featuredImage ? (
                        <Image
                          src={article.featuredImage}
                          alt={article.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-forest/40">
                          <BookOpen className="h-8 w-8" />
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-6">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                        {article.category?.name || "Wellness"}
                      </span>
                      <Link href={`/journal/${article.slug}`}>
                        <h3 className="mt-2 text-lg font-semibold text-charcoal font-heading group-hover:text-forest transition-colors line-clamp-2 leading-snug">
                          {article.title}
                        </h3>
                      </Link>
                      <p className="mt-2.5 text-xs sm:text-sm text-muted-grey line-clamp-3 leading-relaxed">
                        {article.excerpt}
                      </p>

                      <div className="mt-auto pt-6 flex items-center justify-between border-t border-light-border/60 text-xs text-muted-grey">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-gold" />
                          {article.readingTimeMinutes} min read
                        </span>
                        <Link
                          href={`/journal/${article.slug}`}
                          className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
                        >
                          <span>Read</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
