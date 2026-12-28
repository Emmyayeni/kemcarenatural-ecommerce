import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDescriptionContent } from "@/components/product/ProductDescriptionContent";
import Link from "next/link";
import {
  getProductBySlug,
  getPublishedProducts,
} from "@/repositories/product.repository";
import { ProductPurchaseSection } from "@/components/product/ProductPurchaseSection";
import { ProductReviewsSection } from "@/components/product/ProductReviewsSection";
import { ProductImageGallery } from "@/components/product/ProductImageGallery";
import { ProductCard } from "@/components/product/ProductCard";
import { RecentlyViewedProducts } from "@/components/product/RecentlyViewedProducts";
import { getProductReviews } from "@/services/review.service";
import { PLACEHOLDER_PRODUCTS } from "@/config/brand-assets";
import {
  Star,
  ChevronRight,
  Leaf,
  BookOpen,
  Droplets,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { getCurrentUser } from "@/lib/permissions";

export const instant = false;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function resolveProduct(slug: string) {
  try {
    const dbProduct = await getProductBySlug(slug);
    if (dbProduct) return dbProduct;
  } catch (error) {
    console.error("Error fetching product:", error);
  }

  const fallback = PLACEHOLDER_PRODUCTS.find((p) => p.slug === slug);
  if (!fallback) return null;

  return {
    id: fallback.id,
    name: fallback.name,
    slug: fallback.slug,
    shortDescription: fallback.shortDescription,
    description: fallback.description,
    ingredients: fallback.ingredients,
    directions: fallback.directions,
    warnings: fallback.warnings,
    basePrice: fallback.basePrice,
    salePrice: fallback.salePrice,
    images: [{ url: fallback.imageUrl, altText: fallback.name }],
    inventory: { availableQuantity: fallback.stock },
    productCategories: [
      { category: { name: fallback.category, slug: fallback.categorySlug } },
    ],
    variants: [],
    isTemporaryMock: true,
  };
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await resolveProduct(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  const imageUrl = product.images?.[0]?.url;
  return {
    title: product.name,
    description: product.shortDescription || product.description || undefined,
    openGraph: {
      title: `${product.name} | Kemcare Natural`,
      description: product.shortDescription || undefined,
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await resolveProduct(slug);

  if (!product) {
    notFound();
  }

  const canReviewProduct = !("isTemporaryMock" in product && product.isTemporaryMock);
  const currentUser = canReviewProduct ? await getCurrentUser() : null;
  const isHeartBalance = /heartbalance/i.test(product.name);
  const images = isHeartBalance
    ? [{ url: "/images/hero/heartbalance-studio.png", altText: product.name },
       { url: "/images/hero/heartbalance.jpeg", altText: "HeartBalance Tea label" }, ...product.images]
    :
    product.images?.length > 0
      ? product.images
      : [{ url: "/images/moringa-powder.jpg", altText: product.name }];
  const primaryImage = images[0].url;
  const stock = product.inventory?.availableQuantity ?? 10;
  const categoryName =
    product.productCategories?.[0]?.category?.name || "Natural Wellness";
  const categorySlug = product.productCategories?.[0]?.category?.slug;
  const productDescription = product.description || product.shortDescription;

  let reviews: Awaited<ReturnType<typeof getProductReviews>> = [];
  let relatedProducts: Array<{
    id: string;
    name: string;
    slug: string;
    basePrice: number;
    salePrice?: number | null;
    images: Array<{ url: string }>;
    inventory?: { availableQuantity: number } | null;
    productCategories: Array<{ category?: { name: string } | null }>;
  }> = [];

  try {
    const [fetchedReviews, fetchedRelated] = await Promise.all([
      canReviewProduct ? getProductReviews(product.id) : Promise.resolve([]),
      getPublishedProducts({
        excludeId: canReviewProduct ? product.id : undefined,
        limit: 4,
      }),
    ]);
    reviews = fetchedReviews;
    relatedProducts = fetchedRelated;
  } catch (error) {
    console.error("Error loading product supplementary data:", error);
  }

  if (relatedProducts.length === 0) {
    relatedProducts = PLACEHOLDER_PRODUCTS.filter((p) => p.slug !== product.slug)
      .slice(0, 4)
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        basePrice: p.basePrice,
        salePrice: p.salePrice,
        images: [{ url: p.imageUrl }],
        inventory: { availableQuantity: p.stock },
        productCategories: [{ category: { name: p.category } }],
      }));
  }

  const reviewCount = reviews.length;
  const avgRating =
    reviewCount > 0
      ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviewCount
      : 0;
  const roundedStars = Math.round(avgRating);

  const infoSections = [
    productDescription
      ? {
          key: "description",
          title: "Description",
          icon: BookOpen,
          content: (
            <ProductDescriptionContent
              content={productDescription}
              className="space-y-3 text-sm leading-relaxed text-charcoal/75"
            />
          ),
        }
      : null,
    product.ingredients
      ? {
          key: "ingredients",
          title: "Ingredients",
          icon: Leaf,
          content: (
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.ingredients}
            </p>
          ),
        }
      : null,
    product.directions
      ? {
          key: "directions",
          title: "How to Use",
          icon: Droplets,
          content: (
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.directions}
            </p>
          ),
        }
      : null,
    product.warnings
      ? {
          key: "warnings",
          title: "Safety & Storage",
          icon: AlertCircle,
          content: (
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.warnings}
            </p>
          ),
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="kem-product bg-ivory">
      <div className="mx-auto max-w-[1380px] px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 py-5 text-xs text-muted-grey sm:py-6"
        >
          <Link href="/" className="transition-colors hover:text-forest">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
          <Link href="/shop" className="transition-colors hover:text-forest">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
          {categorySlug ? (
            <Link
              href={`/shop?category=${categorySlug}`}
              className="transition-colors hover:text-forest"
            >
              {categoryName}
            </Link>
          ) : (
            <span>{categoryName}</span>
          )}
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
          <span className="truncate font-medium text-charcoal">{product.name.split(" – ")[0]}</span>
        </nav>

        {/* Product Hero Split */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:col-span-6 xl:col-span-7">
            <ProductImageGallery images={images} productName={product.name} />
          </div>

          <div className="kem-buy lg:col-span-6 xl:col-span-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              {categorySlug ? (
                <Link
                  href={`/shop?category=${categorySlug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sage/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:bg-sage"
                >
                  <Leaf className="h-3 w-3" />
                  {categoryName}
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                  <Leaf className="h-3 w-3" />
                  {categoryName}
                </span>
              )}

              {reviewCount > 0 ? (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 text-xs text-muted-grey transition-colors hover:text-forest"
                >
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${avgRating.toFixed(1)} out of 5 stars`}
                  >
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < roundedStars
                            ? "fill-gold text-gold"
                            : "text-charcoal/15"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-charcoal">
                    {avgRating.toFixed(1)}
                  </span>
                  <span>({reviewCount})</span>
                </a>
              ) : (
                <a
                  href="#reviews"
                  className="text-xs text-muted-grey underline-offset-4 transition-colors hover:text-forest hover:underline"
                >
                  Write a review
                </a>
              )}
            </div>

            <h1 className="text-3xl font-semibold leading-[1.1] tracking-tight text-charcoal sm:text-4xl font-heading">
              {product.name.split(" – ")[0]}
            </h1>

            {product.shortDescription && (
              <ProductDescriptionContent
                content={product.shortDescription}
                className="mt-3.5 space-y-2 text-sm leading-relaxed text-muted-grey sm:text-[15px]"
              />
            )}

            <div className="my-6 border-t border-light-border/75" />

            <ProductPurchaseSection
              productId={product.id}
              name={product.name}
              slug={product.slug}
              basePrice={product.basePrice}
              salePrice={product.salePrice}
              imageUrl={primaryImage}
              stock={stock}
              variants={product.variants || []}
            />
          </div>
        </div>

        {/* Product Information Section */}
        {infoSections.length > 0 && (
          <section className="mt-12 sm:mt-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                  Details &amp; Formulation
                </span>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl font-heading">
                  Product Information
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {infoSections.map((section) => {
                const Icon = section.icon;
                const isWide =
                  section.key === "description" && infoSections.length >= 3;
                return (
                  <div
                    key={section.key}
                    className={`rounded-2xl border border-light-border/50 bg-white p-6 shadow-2xs sm:p-7 ${
                      isWide ? "md:col-span-2" : ""
                    }`}
                  >
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage/70 text-forest">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="text-sm font-semibold text-charcoal font-heading">
                        {section.title}
                      </h3>
                    </div>
                    {section.content}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Reviews */}
        <div id="reviews" className="mt-12 scroll-mt-24 sm:mt-16">
          <ProductReviewsSection
            productId={product.id}
            productSlug={product.slug}
            productName={product.name}
            canReview={canReviewProduct}
            isSignedIn={Boolean(currentUser)}
            initialReviews={reviews}
          />
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 border-t border-light-border/75 pt-12 sm:mt-16 sm:pt-14">
            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                  Curated Pairing
                </span>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl font-heading">
                  You May Also Like
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest transition-colors hover:text-deep-forest"
              >
                <span>Browse All Formulations</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="kem-products">
              {relatedProducts.map((item) => {
                const img = item.images?.[0]?.url || "/images/moringa-powder.jpg";
                const secondaryImg = item.images?.[1]?.url;
                const cat =
                  item.productCategories?.[0]?.category?.name ||
                  "Natural Wellness";
                const itemStock = item.inventory?.availableQuantity ?? 10;

                return (
                  <ProductCard
                    key={item.id}
                    id={item.id}
                    name={item.name}
                    slug={item.slug}
                    categoryName={cat}
                    basePrice={item.basePrice}
                    salePrice={item.salePrice}
                    imageUrl={img}
                    secondaryImageUrl={secondaryImg}
                    stock={itemStock}
                    isAvailable={itemStock > 0}
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        <RecentlyViewedProducts
          currentProduct={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            categoryName,
            basePrice: product.basePrice,
            salePrice: product.salePrice,
            imageUrl: primaryImage,
            stock,
          }}
        />
      </div>
    </div>
  );
}
