import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { getPublishedProducts } from "@/repositories/product.repository";
import { getPublishedArticles } from "@/repositories/article.repository";
import { ProductCard } from "@/components/product/ProductCard";
import { NatureUnfoldsExperience } from "@/components/storefront/NatureUnfoldsExperience";
import { NewsletterSubscribeForm } from "@/components/storefront/NewsletterSubscribeForm";
import {
  MaskedTextReveal,
  ExpandingVisual,
} from "@/components/motion/ScrollPrimitives";
import { FadeIn } from "@/components/ui/motion";
import {
  BRAND_IMAGES,
  WELLNESS_CUP_CARDS,
  PLACEHOLDER_TESTIMONIALS,
  PLACEHOLDER_ARTICLES,
} from "@/config/brand-assets";
import {
  Leaf,
  ShieldCheck,
  Truck,
  Headphones,
  ArrowRight,
  Mail,
  Quote,
} from "lucide-react";

export const instant = false;

type HomepageArticle =
  | Awaited<ReturnType<typeof getPublishedArticles>>[number]
  | (typeof PLACEHOLDER_ARTICLES)[number];

export default async function HomePage() {
  await connection();

  let homepageProducts: Awaited<ReturnType<typeof getPublishedProducts>> = [];
  let journalArticles: HomepageArticle[] = [];

  try {
    [homepageProducts, journalArticles] = await Promise.all([
      getPublishedProducts({ limit: 4, featuredFirst: true }),
      getPublishedArticles(3),
    ]);
  } catch (error) {
    console.error("Error loading homepage data:", error);
  }

  if (journalArticles.length === 0) {
    journalArticles = PLACEHOLDER_ARTICLES;
  }

  return (
    <div className="w-full bg-ivory overflow-x-clip">
      {/* 1. Signature Hero & Jar-Drop Scroll Experience */}
      <NatureUnfoldsExperience />

      {/* 2. Trust & Benefits Horizontal Strip */}
      <section className="border-y border-light-border/60 bg-white">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-light-border/60 lg:grid-cols-4">
            <div className="flex items-center justify-center gap-3 py-6 px-4">
              <Leaf className="h-4 w-4 text-forest shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-charcoal">
                Natural Ingredients
              </span>
            </div>
            <div className="flex items-center justify-center gap-3 py-6 px-4">
              <ShieldCheck className="h-4 w-4 text-forest shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-charcoal">
                Quality Focused
              </span>
            </div>
            <div className="flex items-center justify-center gap-3 py-6 px-4">
              <Truck className="h-4 w-4 text-forest shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-charcoal">
                Nationwide Delivery
              </span>
            </div>
            <div className="flex items-center justify-center gap-3 py-6 px-4">
              <Headphones className="h-4 w-4 text-forest shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-charcoal">
                Customer Support
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Wellness in Every Cup (Reference Showcase) */}
      <section className="bg-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left Intro + Herbal Cup */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-12 items-center gap-6">
              <div className="sm:col-span-7 space-y-4">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-forest">
                  Our Products
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-charcoal font-heading leading-tight">
                  Wellness in Every Cup
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-grey">
                  Explore our range of premium herbal teas and wellness
                  products.
                </p>
                <div className="pt-1">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-deep-forest"
                  >
                    <span>View All Products</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="sm:col-span-5">
                <div className="relative aspect-square w-full max-w-[200px] mx-auto overflow-hidden rounded-2xl bg-ivory">
                  <Image
                    src={BRAND_IMAGES.ingredients.cupTea}
                    alt="Warm golden herbal tea infusion in glass cup"
                    fill
                    sizes="200px"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Right 4 Botanical Ingredient / Product Cards */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {WELLNESS_CUP_CARDS.map((item, idx) => (
                <FadeIn key={item.name} delay={idx * 0.06} className="h-full">
                  <Link
                    href={`/product/${item.slug}`}
                    className="group flex h-full flex-col items-center justify-between rounded-xl border border-light-border/60 bg-white p-3.5 text-center shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-forest/25 hover:shadow-md"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-ivory">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 45vw, 180px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-3 space-y-1">
                      <h3 className="text-sm font-bold text-charcoal group-hover:text-forest transition-colors font-heading">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-muted-grey leading-snug">
                        {item.subtitle}
                      </p>
                      <span className="inline-flex items-center gap-1 pt-1 text-[11px] font-semibold text-forest opacity-85 group-hover:opacity-100">
                        View Product <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. About Kemcare Natural / Nature & Ingredients Expansion */}
      <section className="bg-white py-16 sm:py-24 border-t border-light-border/60">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <MaskedTextReveal className="lg:col-span-7 space-y-3">
              <div className="overflow-hidden">
                <span className="reveal-line block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                  About Kemcare Natural
                </span>
              </div>
              <div className="overflow-hidden">
                <h2 className="reveal-line text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-charcoal font-heading leading-tight">
                  Pure Ingredients,{" "}
                  <span className="font-serif italic font-normal text-forest">
                    Thoughtfully Crafted.
                  </span>
                </h2>
              </div>
            </MaskedTextReveal>

            <p className="lg:col-span-5 text-sm leading-relaxed text-muted-grey">
              From shade-dried leaves to cold-pressed botanical oils, every
              harvest batch is processed gently to preserve natural phytonutrients
              without synthetic fillers.
            </p>
          </div>

          <ExpandingVisual>
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden rounded-2xl border border-light-border/60 bg-sage shadow-sm">
              <Image
                src={BRAND_IMAGES.ingredients.botanicalExtraction}
                alt="Botanical extraction and pure herbal ingredients"
                fill
                sizes="100vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-charcoal/55 via-charcoal/15 to-transparent" />
              <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 max-w-md space-y-3 text-white">
                <p className="text-xs sm:text-sm leading-relaxed text-white/90">
                  Single-origin Nigerian botanicals crafted in small batches for
                  daily equilibrium.
                </p>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-xs font-semibold text-forest transition-colors hover:bg-white"
                >
                  <span>Our Story &amp; Standards</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </ExpandingVisual>
        </div>
      </section>

      {/* 5. Featured Products Section */}
      <section className="bg-ivory py-16 sm:py-24 border-t border-light-border/60">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <MaskedTextReveal className="max-w-lg space-y-2.5">
              <div className="overflow-hidden">
                <span className="reveal-line block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                  Our Formulations
                </span>
              </div>
              <div className="overflow-hidden">
                <h2 className="reveal-line text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal font-heading">
                  Nature&apos;s Best, In One Place.
                </h2>
              </div>
              <p className="text-sm text-muted-grey leading-relaxed">
                Small-batch herbal teas, nutrient-dense powders, and pure
                botanical oils formulated for everyday vitality.
              </p>
            </MaskedTextReveal>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-forest px-6 py-3 text-xs font-semibold text-white transition-all hover:bg-deep-forest shadow-2xs"
            >
              <span>Browse All Products</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {homepageProducts.map((product, idx) => {
              const img = product.images[0]?.url;
              const secondaryImg = product.images[1]?.url;
              const cat = product.productCategories[0]?.category?.name;
              const stockVal = product.inventory?.availableQuantity ?? 0;

              return (
                <FadeIn key={product.id} delay={idx * 0.06} className="h-full">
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
        </div>
      </section>

      {/* 6. Customer Testimonials */}
      <section className="bg-white py-16 sm:py-20 border-t border-light-border/60">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
              Community Reflections
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal font-heading">
              Trusted in Daily Rituals
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PLACEHOLDER_TESTIMONIALS.map((t, idx) => (
              <FadeIn key={t.author} delay={idx * 0.08}>
                <div className="flex h-full flex-col justify-between rounded-xl border border-light-border/60 bg-ivory/60 p-6 space-y-4">
                  <Quote className="h-5 w-5 text-gold" />
                  <p className="text-sm leading-relaxed text-charcoal/85">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="border-t border-light-border pt-4 text-xs">
                    <span className="font-bold text-charcoal">{t.author}</span>
                    <span className="text-muted-grey"> &bull; {t.location}</span>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Editorial Blog Section */}
      <section className="bg-ivory py-16 sm:py-24 border-t border-light-border/60">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <MaskedTextReveal className="max-w-lg space-y-2.5">
              <div className="overflow-hidden">
                <span className="reveal-line block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                  The Kemcare Journal
                </span>
              </div>
              <div className="overflow-hidden">
                <h2 className="reveal-line text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal font-heading">
                  Stay Informed. Live Healthier.
                </h2>
              </div>
              <p className="text-sm text-muted-grey leading-relaxed">
                Essays on botanical science, traditional Nigerian remedies, and
                intentional daily rituals.
              </p>
            </MaskedTextReveal>

            <Link
              href="/journal"
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-forest px-6 py-3 text-xs font-semibold text-white transition-all hover:bg-deep-forest shadow-2xs"
            >
              <span>Explore Journal</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {journalArticles.slice(0, 3).map((article, idx) => {
              const img =
                article.featuredImage || BRAND_IMAGES.products.herbalTea;
              const formattedDate = article.publishedAt
                ? new Date(article.publishedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })
                : "Nov 18, 2026";

              return (
                <FadeIn key={article.id} delay={idx * 0.07} className="h-full">
                  <Link
                    href={`/journal/${article.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-light-border/60 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-forest/25 hover:shadow-lg hover:shadow-charcoal/5"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-sage/40">
                      <Image
                        src={img}
                        alt={article.title}
                        fill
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
        </div>
      </section>

      {/* 8. Newsletter Community Banner */}
      <section className="bg-ivory pb-16 pt-2">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <FadeIn className="relative overflow-hidden rounded-2xl bg-forest px-6 py-10 sm:px-12 sm:py-14 shadow-md">
            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="flex items-start gap-5 lg:col-span-6">
                <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white/10 text-gold">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="space-y-2 text-white">
                  <h2 className="text-2xl sm:text-3xl font-semibold font-heading tracking-tight">
                    Join Our Wellness Community
                  </h2>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                    Receive seasonal botanical guides, mindful ritual notes, and
                    early access to small-batch harvests.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 lg:pl-6">
                <NewsletterSubscribeForm
                  source="HOMEPAGE_BANNER"
                  variant="pill"
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
