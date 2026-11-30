import Link from "next/link";
import { getPublishedArticles, getArticleCategories } from "@/repositories/article.repository";
import { Clock, BookOpen, ArrowRight } from "lucide-react";

export const instant = false;

export default async function JournalPage() {
  let articlesList: any[] = await getPublishedArticles(12);
  const categoriesList = await getArticleCategories();

  // Fallback demo article if database is empty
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
        publishedAt: new Date(),
        featuredImage:
          "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=80",
        category: { name: "Herbal Wisdom" },
        author: { name: "Kemcare Natural" },
      },
      {
        id: "art-2",
        title: "Cold-Pressed Neem Oil: Ancient Apothecary for Troubled Skin",
        slug: "cold-pressed-neem-oil-benefits",
        excerpt:
          "How this distinct, nutrient-heavy oil combats microbial imbalances and promotes cellular repair when used with intention.",
        readingTimeMinutes: 5,
        publishedAt: new Date(),
        featuredImage:
          "https://images.unsplash.com/photo-1608248597359-0a6042ef620e?auto=format&fit=crop&w=1200&q=80",
        category: { name: "Natural Ingredients" },
        author: { name: "Kemcare Natural" },
      },
    ];
  }

  const featured = articlesList[0];
  const rest = articlesList.slice(1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Journal Header */}
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          The Kemcare Journal
        </span>
        <h1 className="mt-1 text-4xl font-bold tracking-tight text-charcoal sm:text-5xl font-heading">
          Essays on Botanical Wellness & Rituals
        </h1>
        <p className="mt-3 text-sm text-charcoal/70 leading-relaxed">
          Thoughtful reflections, botanical guides, and traditional Nigerian
          wellness wisdom for everyday life.
        </p>
      </div>

      {/* Featured Editorial Post */}
      {featured && (
        <div className="mt-12 overflow-hidden rounded-3xl border border-black/8 bg-white transition-all hover:border-forest/30">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 aspect-[16/9] lg:aspect-auto relative overflow-hidden bg-sage/30">
              {featured.featuredImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featured.featuredImage}
                  alt={featured.title}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-sage px-3 py-1 text-xs font-semibold text-deep-green">
                  {featured.category?.name || "Featured Essay"}
                </span>

                <h2 className="text-2xl sm:text-3xl font-bold text-charcoal font-heading leading-tight hover:text-forest transition-colors">
                  <Link href={`/journal/${featured.slug}`}>{featured.title}</Link>
                </h2>

                <p className="text-sm text-charcoal/75 leading-relaxed">
                  {featured.excerpt}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-black/8 pt-6">
                <div className="flex items-center gap-2 text-xs text-charcoal/55">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{featured.readingTimeMinutes} min read</span>
                </div>

                <Link
                  href={`/journal/${featured.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
                >
                  Read essay <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* More Articles Grid */}
      {rest.length > 0 && (
        <div className="mt-16 space-y-6">
          <h2 className="text-2xl font-bold text-charcoal font-heading">
            Recent Publications
          </h2>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((article) => (
              <div
                key={article.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-black/8 bg-white transition-all hover:border-forest/30"
              >
                <Link
                  href={`/journal/${article.slug}`}
                  className="aspect-[16/10] overflow-hidden bg-sage/30 relative"
                >
                  {article.featuredImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={article.featuredImage}
                      alt={article.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-forest/40">
                      <BookOpen className="h-8 w-8" />
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-6">
                  <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                    {article.category?.name || "Wellness"}
                  </span>
                  <Link href={`/journal/${article.slug}`}>
                    <h3 className="mt-2 text-lg font-bold text-charcoal font-heading group-hover:text-forest transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                  </Link>
                  <p className="mt-2 text-xs text-charcoal/70 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>

                  <div className="mt-auto pt-6 flex items-center justify-between text-xs text-charcoal/50">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {article.readingTimeMinutes} min read
                    </span>
                    <Link
                      href={`/journal/${article.slug}`}
                      className="font-medium text-forest hover:underline"
                    >
                      Read →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
