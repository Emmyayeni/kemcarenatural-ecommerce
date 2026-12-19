import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getArticleBySlug } from "@/repositories/article.repository";
import { PLACEHOLDER_ARTICLES } from "@/config/brand-assets";
import { ArrowLeft, Clock, Calendar, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

async function resolveArticle(slug: string) {
  try {
    const dbArticle = await getArticleBySlug(slug);
    if (dbArticle) return dbArticle;
  } catch (error) {
    console.error("Error fetching article:", error);
  }
  return PLACEHOLDER_ARTICLES.find((a) => a.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await resolveArticle(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }
  return {
    title: article.title,
    description: article.excerpt || undefined,
    openGraph: {
      title: article.title,
      description: article.excerpt || undefined,
      images: article.featuredImage ? [{ url: article.featuredImage }] : undefined,
    },
  };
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
  const article = await resolveArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="bg-white">
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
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
            {article.publishedAt && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-gold" />
                <span>
                  {new Date(article.publishedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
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
