import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  ShieldCheck,
  Sparkles,
  HeartHandshake,
  Star,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { getPublishedProducts } from "@/repositories/product.repository";
import { getPublishedArticles } from "@/repositories/article.repository";

export const instant = false;

export default async function HomePage() {
  let bestSellers: any[] = [];
  let journalArticles: any[] = [];

  try {
    [bestSellers, journalArticles] = await Promise.all([
      getPublishedProducts({ limit: 4, featuredOnly: true }),
      getPublishedArticles(3),
    ]);
  } catch (error) {
    console.error("Error loading homepage data:", error);
  }

  // Graceful fallback for initial zero-database state
  if (bestSellers.length === 0) {
    bestSellers = [
      {
        id: "prod-1",
        name: "Kemcare Pure Moringa Leaf Powder",
        slug: "kemcare-pure-moringa-leaf-powder",
        basePrice: 850000,
        salePrice: 750000,
        imageUrl:
          "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
        stock: 45,
        category: "Herbal Extracts",
      },
      {
        id: "prod-2",
        name: "Vitality Herbal Tea Infusion",
        slug: "vitality-herbal-tea-infusion",
        basePrice: 650000,
        salePrice: null,
        imageUrl:
          "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
        stock: 60,
        category: "Natural Teas",
      },
      {
        id: "prod-3",
        name: "Organic Cold-Pressed Neem Oil",
        slug: "organic-cold-pressed-neem-oil",
        basePrice: 520000,
        salePrice: null,
        imageUrl:
          "https://images.unsplash.com/photo-1608248597359-0a6042ef620e?auto=format&fit=crop&w=800&q=80",
        stock: 35,
        category: "Botanical Oils",
      },
      {
        id: "prod-4",
        name: "Restorative African Shea & Calendula Butter",
        slug: "restorative-african-shea-calendula-butter",
        basePrice: 780000,
        salePrice: null,
        imageUrl:
          "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
        stock: 40,
        category: "Body & Balms",
      },
    ];
  }

  return (
    <div className="flex flex-col">
      {/* 01 · Hero Section */}
      <section className="relative overflow-hidden bg-cream py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="max-w-2xl space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-sage px-3.5 py-1 text-xs font-semibold text-deep-forest">
                <Leaf className="h-3.5 w-3.5" />
                <span>Pure Nigerian Botanicals</span>
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-charcoal sm:text-5xl lg:text-6xl font-heading leading-[1.08]">
                A More Thoughtful Way to Wellness.
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-charcoal/75 max-w-xl">
                Discover thoughtfully selected natural wellness products designed
                to complement your everyday wellbeing routine. Formulated with
                uncompromised purity and traditional botanical wisdom.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/shop">
                  <Button size="lg" className="gap-2">
                    Explore Products
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button variant="outline" size="lg">
                    Discover Our Story
                  </Button>
                </Link>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-6 flex flex-wrap items-center gap-6 text-xs text-charcoal/65 border-t border-light-border">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-forest" />
                  <span>100% Traceable Herbs</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-forest" />
                  <span>Cold-Pressed & Unrefined</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-forest" />
                  <span>Nationwide Nigerian Dispatch</span>
                </div>
              </div>
            </div>

            {/* Editorial Visual */}
            <div className="relative aspect-[4/3] lg:aspect-square w-full overflow-hidden rounded-3xl bg-sage/40 border border-light-border shadow-xs lg:col-span-5">
              <div className="absolute top-4 right-4 z-10 flex h-14 w-14 items-center justify-center rounded-full bg-white/95 p-1 shadow-md backdrop-blur-xs border border-white/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-badge.jpg"
                  alt="Kemcare Natural Seal"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80"
                alt="Kemcare Natural Botanicals"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent flex items-end p-6 sm:p-8">
                <div className="text-white space-y-1">
                  <p className="text-xs uppercase tracking-widest font-semibold text-sage">
                    Ethical Harvest
                  </p>
                  <p className="text-lg font-bold font-heading">
                    Small-Batch Shade-Dried Moringa
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Featured Categories */}
      <section className="bg-white py-20 border-y border-light-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                Apothecary Catalogue
              </span>
              <h2 className="mt-1 text-3xl font-bold text-charcoal font-heading">
                Explore Our Collections
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-charcoal/70">
                Pure, targeted preparations crafted for daily vitality and calm.
              </p>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
            >
              Browse complete collection <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Herbal Extracts & Powders",
                desc: "Shade-dried nutrient powders supporting whole-body balance.",
                slug: "herbal-extracts",
                image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=80",
              },
              {
                title: "Natural Wellness Teas",
                desc: "Wild lemongrass, ginger root, and soothing floral blends.",
                slug: "natural-teas",
                image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80",
              },
              {
                title: "Pure Botanical Oils",
                desc: "Cold-pressed virgin neem, baobab, and therapeutic oils.",
                slug: "botanical-oils",
                image: "https://images.unsplash.com/photo-1608248597359-0a6042ef620e?auto=format&fit=crop&w=600&q=80",
              },
              {
                title: "Organic Body & Balms",
                desc: "Unrefined shea butter salves for barrier hydration.",
                slug: "body-balms",
                image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80",
              },
            ].map((col) => (
              <Link
                key={col.slug}
                href={`/shop?category=${col.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-light-border bg-cream/40 transition-all hover:border-forest/40 hover:shadow-xs"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-sage/20 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={col.image}
                    alt={col.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-charcoal font-heading group-hover:text-forest transition-colors">
                      {col.title}
                    </h3>
                    <p className="mt-1 text-xs text-charcoal/70 leading-relaxed">
                      {col.desc}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-semibold text-forest inline-flex items-center gap-1">
                    Shop collection <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · Best Sellers Section */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                Customer Favourites
              </span>
              <h2 className="mt-1 text-3xl font-bold text-charcoal font-heading">
                Best-Selling Formulations
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-charcoal/70">
                Our most revered botanical remedies for everyday nourishment.
              </p>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
            >
              View all products <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                name={item.name}
                slug={item.slug}
                basePrice={item.basePrice}
                salePrice={item.salePrice}
                imageUrl={
                  item.imageUrl ||
                  item.images?.[0]?.url ||
                  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80"
                }
                stock={item.stock ?? item.inventory?.availableQuantity ?? 20}
                categoryName={item.category || item.productCategories?.[0]?.category?.name}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 04 · Brand Story Section */}
      <section className="bg-white py-20 border-t border-light-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5 relative aspect-square overflow-hidden rounded-3xl border border-light-border bg-sage/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1000&q=80"
                alt="Brand philosophy and natural botanicals"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                Heritage & Purity
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-charcoal font-heading leading-tight">
                Rooted in Nature. Made with Intention.
              </h2>
              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
                Kemcare Natural was founded on a simple truth: nature provides
                everything our bodies require to thrive when we cultivate with
                respect and process with care.
              </p>
              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
                We reject synthetic fragrances, petroleum fillers, and opaque
                proprietary blends. Every single powder, oil, and balm is
                traceable directly to authentic Nigerian botanical origins,
                crafted in gentle batches to preserve living potency.
              </p>

              <div className="pt-2">
                <Link href="/about">
                  <Button variant="outline" className="gap-2">
                    Read Our Complete Story
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05 · Featured Botanical Spotlight */}
      <section className="bg-sage/40 py-20 border-y border-light-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-light-border p-8 sm:p-12 lg:p-16 shadow-xs">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <div className="space-y-6">
                <span className="inline-block rounded-full bg-sage px-3 py-1 text-xs font-semibold text-deep-forest">
                  Botanical Spotlight
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-charcoal font-heading">
                  Moringa Oleifera: West Africa&apos;s Tree of Life
                </h2>
                <p className="text-sm leading-relaxed text-charcoal/75">
                  Cultivated without synthetic pesticides in Northern Nigeria,
                  our Moringa leaves are gently shade-dried at low temperatures
                  to protect delicate phytonutrients, iron, calcium, and vitamin
                  synergy.
                </p>
                <ul className="space-y-2.5 text-xs text-charcoal/80">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-forest shrink-0" />
                    <span>Bio-available micronutrients for sustained energy</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-forest shrink-0" />
                    <span>Pure single-ingredient whole leaf powder</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-forest shrink-0" />
                    <span>Ethically sourced directly from partner grower families</span>
                  </li>
                </ul>

                <div className="pt-2">
                  <Link href="/product/kemcare-pure-moringa-leaf-powder">
                    <Button size="lg" className="gap-2">
                      Shop Moringa Powder (₦7,500)
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="relative aspect-square overflow-hidden rounded-2xl bg-sage/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80"
                  alt="Pure Moringa Powder Preparation"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 · Why Choose Kemcare Natural */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              The Kemcare Promise
            </span>
            <h2 className="mt-1 text-3xl font-bold text-charcoal font-heading sm:text-4xl">
              Why Thoughtful Customers Trust Us
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-charcoal/70">
              Clear standards, zero compromise, and absolute respect for your
              wellbeing.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-light-border bg-white p-8 space-y-4 shadow-2xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage text-forest">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold font-heading text-charcoal">
                100% Honest Formulation
              </h3>
              <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed">
                What is written on our jar is what is inside. No hidden
                preservatives, artificial binders, or unauthorized dilutions.
              </p>
            </div>

            <div className="rounded-2xl border border-light-border bg-white p-8 space-y-4 shadow-2xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage text-forest">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold font-heading text-charcoal">
                Small-Batch Freshness
              </h3>
              <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed">
                We mill botanical powders and pour butters in small weekly
                batches to protect active aromatic oils and potency.
              </p>
            </div>

            <div className="rounded-2xl border border-light-border bg-white p-8 space-y-4 shadow-2xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage text-forest">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold font-heading text-charcoal">
                Direct Nigerian Sourcing
              </h3>
              <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed">
                We work directly with sustainable farming partners across
                Nigeria, fostering ethical compensation and community roots.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 07 · The Kemcare Journal */}
      <section className="bg-white py-20 border-t border-light-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                Wellness Education
              </span>
              <h2 className="mt-1 text-3xl font-bold text-charcoal font-heading">
                From The Kemcare Journal
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-charcoal/70">
                Insights, ritual guides, and botanical research for daily balance.
              </p>
            </div>
            <Link
              href="/journal"
              className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
            >
              Explore all essays <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title:
                  "The Ancient Power of Moringa: Nigeria's Green Miracle for Modern Vitality",
                slug: "ancient-power-of-moringa",
                category: "Herbal Wisdom",
                readTime: 4,
                image:
                  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
                excerpt:
                  "Explore the rich bio-active profile of Moringa Oleifera and how incorporating this nutrient-dense tree into your daily rituals cultivates lasting resilience.",
              },
              {
                title:
                  "Cold-Pressed Neem Oil: Ancient Apothecary for Troubled Skin",
                slug: "cold-pressed-neem-oil-benefits",
                category: "Natural Ingredients",
                readTime: 5,
                image:
                  "https://images.unsplash.com/photo-1608248597359-0a6042ef620e?auto=format&fit=crop&w=800&q=80",
                excerpt:
                  "How this distinct, nutrient-heavy oil combats microbial imbalances and promotes cellular repair when used with intention.",
              },
              {
                title:
                  "Evening Tea Rituals: Lemongrass and Ginger for Digestive Calm",
                slug: "evening-tea-rituals",
                category: "Healthy Living",
                readTime: 3,
                image:
                  "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
                excerpt:
                  "Creating a calming transition between the demands of the day and deep nighttime restoration with West African herbal teas.",
              },
            ].map((art) => (
              <Link
                key={art.slug}
                href={`/journal/${art.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-light-border bg-cream/30 transition-all hover:border-forest/40 hover:shadow-xs"
              >
                <div className="aspect-[16/10] overflow-hidden bg-sage/30 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={art.image}
                    alt={art.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                    {art.category}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-charcoal font-heading group-hover:text-forest transition-colors line-clamp-2">
                    {art.title}
                  </h3>
                  <p className="mt-2 text-xs text-charcoal/70 line-clamp-2 leading-relaxed">
                    {art.excerpt}
                  </p>
                  <div className="mt-auto pt-4 flex items-center justify-between text-xs text-charcoal/50">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {art.readTime} min read
                    </span>
                    <span className="font-semibold text-forest">Read →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 08 · Customer Testimonials */}
      <section className="bg-cream py-20 border-t border-light-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              Authentic Feedback
            </span>
            <h2 className="mt-1 text-3xl font-bold text-charcoal font-heading sm:text-4xl">
              From Our Wellness Community
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                quote:
                  "The quality of the moringa powder is exceptional. Deep emerald colour and earthy, fresh taste. I use it every morning before work.",
                author: "Dr. Funmi Alabi",
                location: "Victoria Island, Lagos",
              },
              {
                quote:
                  "Finding pure unadulterated cold-pressed neem oil locally in Nigeria used to be so difficult. Kemcare’s neem oil cleared my scalp issues in two weeks.",
                author: "Chinedu Okafor",
                location: "Abuja, FCT",
              },
              {
                quote:
                  "The whipped calendula shea butter is so gentle on my daughter’s eczema. It melts right into the skin without being sticky. Beautiful packaging as well.",
                author: "Zainab Mohammed",
                location: "Kaduna",
              },
            ].map((t, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-light-border bg-white p-8 space-y-4 shadow-2xs"
              >
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-charcoal/80 leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="border-t border-light-border pt-4">
                  <p className="text-xs font-bold text-charcoal font-heading">
                    {t.author}
                  </p>
                  <p className="text-[11px] text-muted-grey">{t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 09 · Newsletter Section */}
      <section className="bg-white py-20 border-t border-light-border">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Mindful Communication
          </span>
          <h2 className="mt-1 text-3xl font-bold text-charcoal font-heading sm:text-4xl">
            Quiet Notes on Holistic Living
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-charcoal/70 leading-relaxed">
            Receive seasonal botanical reflections, new harvest notifications,
            and gentle wellness rituals directly in your inbox. No spam, ever.
          </p>

          <form className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="flex-1 rounded-full border border-light-border bg-cream/40 px-5 py-3 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
            />
            <Button type="submit" size="lg" className="rounded-full px-8">
              Subscribe
            </Button>
          </form>
          <p className="mt-3 text-[11px] text-muted-grey">
            You can unsubscribe at any time. Read our{" "}
            <Link href="/privacy-policy" className="underline hover:text-forest">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
