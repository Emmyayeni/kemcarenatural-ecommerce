import { notFound } from "next/navigation";
import Link from "next/link";
import { getArticleBySlug } from "@/repositories/article.repository";
import { ArrowLeft, Clock, Calendar, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  let article: any = await getArticleBySlug(slug);

  // Fallback demo article if DB is fresh
  if (!article) {
    if (slug === "ancient-power-of-moringa") {
      article = {
        title:
          "The Ancient Power of Moringa: Nigeria's Green Miracle for Modern Vitality",
        slug: "ancient-power-of-moringa",
        excerpt:
          "Explore the rich bio-active profile of Moringa Oleifera and how incorporating this nutrient-dense tree into your daily rituals cultivates lasting resilience.",
        content: `Moringa oleifera has been revered across Nigeria and West Africa for generations as a botanical reservoir of wellness. Known locally as *Zogale* in the North, this resilient tree thrives in our climate and yields leaves rich in concentrated vital nutrition.

Rich in vitamins A, C, and E, as well as plant-available iron, calcium, and essential amino acids, Moringa serves as an exceptional whole-food companion for busy modern lives.

### Why Moringa Stands Apart
Unlike isolated synthetic supplements, natural botanicals work through synergy:
- **Bio-available Micronutrients**: Gentle on digestion and easily absorbed by the body.
- **Natural Antioxidants**: Flavonoids and polyphenols (including quercetin and chlorogenic acid) that combat cellular oxidative stress.
- **Sustained Energy**: Nourishes without the caffeine spike or subsequent crash.

### How to Enjoy Your Daily Ritual
We recommend stirring one level teaspoon of Kemcare Pure Moringa Powder into warm water with a touch of fresh lemon juice, or blending it effortlessly into your morning smoothie bowl or traditional pap.

Consistency is key: allowing natural plant compounds to gently integrate into your system over weeks produces the most enduring sense of lightness, digestive ease, and daily clarity.`,
        featuredImage:
          "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=80",
        readingTimeMinutes: 4,
        publishedAt: new Date(),
        category: { name: "Herbal Wisdom" },
        author: { name: "Kemcare Natural Apothecary" },
      };
    } else {
      notFound();
    }
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Back button */}
      <nav className="mb-8">
        <Link
          href="/journal"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal/60 hover:text-forest transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Journal
        </Link>
      </nav>

      {/* Article Header */}
      <header className="space-y-4">
        {article.category?.name && (
          <span className="inline-block rounded-full bg-sage px-3.5 py-1 text-xs font-semibold text-deep-green">
            {article.category.name}
          </span>
        )}

        <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-5xl font-heading leading-tight">
          {article.title}
        </h1>

        <p className="text-lg text-charcoal/70 leading-relaxed">
          {article.excerpt}
        </p>

        {/* Metadata */}
        <div className="flex flex-wrap items-center gap-6 border-y border-black/8 py-4 text-xs text-charcoal/55">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-charcoal">
              {article.author?.name || "Kemcare Natural"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>{article.readingTimeMinutes} min read</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>{new Date(article.publishedAt || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
        </div>
      </header>

      {/* Hero Image */}
      {article.featuredImage && (
        <div className="my-10 aspect-[16/9] overflow-hidden rounded-3xl border border-black/8 bg-sage/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.featuredImage}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Article Content */}
      <div className="prose prose-stone max-w-none space-y-6 text-charcoal/85 leading-relaxed text-base sm:text-lg">
        {article.content.split("\n\n").map((para: string, idx: number) => {
          if (para.startsWith("### ")) {
            return (
              <h3
                key={idx}
                className="text-2xl font-bold font-heading text-charcoal pt-4 pb-2"
              >
                {para.replace("### ", "")}
              </h3>
            );
          }
          if (para.startsWith("- ")) {
            const listItems = para.split("\n");
            return (
              <ul key={idx} className="list-disc pl-6 space-y-2">
                {listItems.map((li, i) => (
                  <li key={i}>{li.replace("- ", "")}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={idx} className="leading-relaxed">
              {para}
            </p>
          );
        })}
      </div>

      {/* Related Product Callout */}
      <div className="mt-16 rounded-2xl bg-cream border border-forest/15 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest">
            <Leaf className="h-3.5 w-3.5" />
            <span>Featured Botanical</span>
          </div>
          <h3 className="text-xl font-bold text-charcoal font-heading">
            Kemcare Pure Moringa Leaf Powder
          </h3>
          <p className="text-xs text-charcoal/70 max-w-md">
            100% shade-dried organic leaf powder harvested ethically in Nigeria.
          </p>
        </div>

        <Link href="/product/kemcare-pure-moringa-leaf-powder">
          <Button size="lg">View Preparation</Button>
        </Link>
      </div>
    </article>
  );
}
