import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug } from "@/repositories/product.repository";
import { ProductPurchaseSection } from "@/components/product/ProductPurchaseSection";
import { ProductReviewsSection } from "@/components/product/ProductReviewsSection";
import { ProductImageGallery } from "@/components/product/ProductImageGallery";
import { getProductReviews } from "@/services/review.service";
import { getCurrentUser } from "@/lib/permissions";
import { PLACEHOLDER_PRODUCTS } from "@/config/brand-assets";
import { Star, ArrowLeft } from "lucide-react";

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
  const product: any = await resolveProduct(slug);

  if (!product) {
    notFound();
  }

  const images =
    product.images?.length > 0
      ? product.images
      : [{ url: "/images/moringa-powder.jpg", altText: product.name }];
  const primaryImage = images[0].url;
  const stock = product.inventory?.availableQuantity ?? 10;
  const categoryName =
    product.productCategories?.[0]?.category?.name || "Natural Wellness";
  const categorySlug = product.productCategories?.[0]?.category?.slug;

  let reviews: any[] = [];
  let currentUser: any = null;

  try {
    [reviews, currentUser] = await Promise.all([
      getProductReviews(product.id),
      getCurrentUser(),
    ]);
  } catch (error) {
    console.error("Error loading product reviews or user:", error);
  }

  const reviewCount = reviews.length;
  const avgRating =
    reviewCount > 0
      ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviewCount
      : 0;
  const roundedStars = Math.round(avgRating);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs font-medium text-charcoal/60"
      >
        <Link href="/shop" className="hover:text-forest flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shop
        </Link>
        <span>/</span>
        {categorySlug ? (
          <Link
            href={`/shop?category=${categorySlug}`}
            className="text-charcoal/55 hover:text-forest transition-colors"
          >
            {categoryName}
          </Link>
        ) : (
          <span className="text-charcoal/45">{categoryName}</span>
        )}
        <span>/</span>
        <span className="text-charcoal truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left: Product Image Gallery */}
        <ProductImageGallery images={images} productName={product.name} />

        {/* Right: Info & Purchase Action */}
        <div className="flex flex-col space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              {categoryName}
            </span>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
              {product.name}
            </h1>
            {product.shortDescription && (
              <p className="mt-3 text-base leading-relaxed text-charcoal/75">
                {product.shortDescription}
              </p>
            )}
          </div>

          {/* Rating Summary */}
          <div className="flex items-center gap-2.5 border-y border-light-border py-3">
            {reviewCount > 0 ? (
              <>
                <div className="flex text-gold" aria-label={`${avgRating.toFixed(1)} out of 5 stars`}>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < roundedStars
                          ? "fill-gold text-gold"
                          : "text-light-border"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-charcoal">
                  {avgRating.toFixed(1)}
                </span>
                <a
                  href="#reviews"
                  className="text-xs text-muted-grey hover:text-forest transition-colors"
                >
                  ({reviewCount} verified{" "}
                  {reviewCount === 1 ? "review" : "reviews"})
                </a>
              </>
            ) : (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-xs text-muted-grey hover:text-forest transition-colors"
              >
                <Star className="h-3.5 w-3.5 text-gold" />
                <span>No reviews yet &bull; Be the first to review</span>
              </a>
            )}
          </div>

          {/* Interactive Purchase Selector & CTA */}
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

      {/* Product Details Tabs / Sections */}
      <div className="mt-16 border-t border-light-border pt-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Detailed Description */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-charcoal font-heading">
              About This Botanical
            </h2>
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.description || product.shortDescription}
            </p>
          </div>

          {/* Ingredients */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-charcoal font-heading">
              Purity &amp; Ingredients
            </h2>
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.ingredients ||
                "100% wild-crafted Nigerian botanical extract. No preservatives, artificial colours, or fillers."}
            </p>
          </div>

          {/* Usage & Directions */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-charcoal font-heading">
              Directions for Use
            </h2>
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.directions ||
                "Enjoy as part of your mindful daily routine. Keep sealed tightly in a dry, temperate atmosphere."}
            </p>
            {product.warnings && (
              <p className="mt-2 text-xs text-amber-800 font-medium">
                Note: {product.warnings}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Verified Reviews Section */}
      <div id="reviews" className="mt-16 scroll-mt-24">
        <ProductReviewsSection
          productId={product.id}
          productSlug={product.slug}
          initialReviews={reviews}
          isLoggedIn={!!currentUser}
        />
      </div>
    </div>
  );
}
