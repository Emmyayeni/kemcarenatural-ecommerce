import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getArticleBySlug } from "@/repositories/article.repository";
import { ArrowLeft, Clock, Calendar, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-charcoal">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function renderArticleBody(content: string): React.ReactNode[] {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyPrefix}`} className="list-disc pl-6 space-y-2.5">
        {listBuffer.map((item, i) => (
          <li key={i}>{renderInlineMarkdown(item)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (line.startsWith("### ")) {
      flushList(idx);
      blocks.push(
        <h3
          key={`h3-${idx}`}
          className="text-2xl font-semibold font-heading text-charcoal pt-6 pb-1"
        >
          {renderInlineMarkdown(line.slice(4))}
        </h3>
      );
      return;
    }
    if (line.startsWith("- ")) {
      listBuffer.push(line.slice(2));
      return;
    }
    flushList(idx);
    blocks.push(
      <p key={`p-${idx}`} className="leading-[1.78]">
        {renderInlineMarkdown(line)}
      </p>
    );
  });

  flushList(lines.length);
  return blocks;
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
          "/images/moringa-powder.jpg",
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
    <div className="bg-white">
      <article className="mx-auto max-w-3xl px-4 py-14 sm:py-20 sm:px-6 lg:px-8">
        {/* Back button */}
        <nav className="mb-10">
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-grey hover:text-forest transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Journal</span>
          </Link>
        </nav>

        {/* Article Header */}
        <header className="space-y-5">
          {article.category?.name && (
            <span className="inline-block rounded-full bg-sage px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest">
              {article.category.name}
            </span>
          )}

          <h1 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-5xl font-heading leading-[1.08]">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-lg sm:text-xl text-muted-grey leading-relaxed font-normal">
              {article.excerpt}
            </p>
          )}

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-6 border-y border-light-border py-4 text-xs text-muted-grey">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-charcoal">
                {article.author?.name || "Kemcare Natural"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gold" />
              <span>{article.readingTimeMinutes} min read</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-gold" />
              <span>
                {new Date(article.publishedAt || Date.now()).toLocaleDateString(
                  "en-GB",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </span>
            </div>
          </div>
        </header>

        {/* Hero Image */}
        {article.featuredImage && (
          <div className="relative my-10 aspect-[16/9] overflow-hidden rounded-3xl border border-light-border bg-sage/30">
            <Image
              src={article.featuredImage}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover object-center"
              priority
            />
          </div>
        )}

        {/* Article Content */}
        <div className="max-w-[68ch] space-y-5 text-charcoal/85 leading-[1.78] text-base sm:text-[17px]">
          {renderArticleBody(article.content)}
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
    </div>
  );
}
