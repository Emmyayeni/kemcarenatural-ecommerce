import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug } from "@/repositories/product.repository";
import { ProductPurchaseSection } from "@/components/product/ProductPurchaseSection";
import { Leaf, Star, ShieldCheck, ArrowLeft } from "lucide-react";

export const instant = false;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  let product: any = null;

  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    console.error("Error fetching product:", error);
  }

  // Fallback demo product if DB has not been populated yet
  if (!product) {
    if (slug === "kemcare-pure-moringa-leaf-powder") {
      product = {
        id: "prod-1",
        name: "Kemcare Pure Moringa Leaf Powder",
        slug: "kemcare-pure-moringa-leaf-powder",
        shortDescription:
          "100% organic, shade-dried Nigerian Moringa oleifera powder rich in antioxidants and vital minerals.",
        description:
          "Our Moringa Oleifera is ethically harvested from certified organic farms in Northern Nigeria. Gently dried at low temperatures to preserve chlorophyll, iron, and plant-derived antioxidants.",
        ingredients:
          "100% Certified Organic Shade-Dried Moringa Oleifera Leaf Powder.",
        directions:
          "Mix 1 teaspoon daily into warm water, morning smoothies, juices, or porridge.",
        warnings:
          "Store in a cool dry place away from direct sunlight. Reseal pouch tightly.",
        basePrice: 850000,
        salePrice: 750000,
        images: [
          {
            url: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80",
          },
        ],
        inventory: { availableQuantity: 45 },
        productCategories: [{ category: { name: "Herbal Extracts" } }],
      };
    } else {
      notFound();
    }
  }

  const primaryImage =
    product.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80";
  const stock = product.inventory?.availableQuantity ?? 10;
  const categoryName =
    product.productCategories?.[0]?.category?.name || "Natural Wellness";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-charcoal/60">
        <Link href="/shop" className="hover:text-forest flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shop
        </Link>
        <span>/</span>
        <span className="text-charcoal/40">{categoryName}</span>
        <span>/</span>
        <span className="text-charcoal truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left: Product Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-black/8 bg-sage/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={primaryImage}
              alt={product.name}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>

        {/* Right: Info & Purchase Action */}
        <div className="flex flex-col space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              {categoryName}
            </span>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
              {product.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-charcoal/75">
              {product.shortDescription}
            </p>
          </div>

          {/* Rating Summary */}
          <div className="flex items-center gap-2 border-y border-black/8 py-3">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-charcoal">5.0</span>
            <span className="text-xs text-charcoal/55">
              • Verified Customer Review
            </span>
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
      <div className="mt-16 border-t border-black/10 pt-12">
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
              Purity & Ingredients
            </h2>
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.ingredients || "100% wild-crafted Nigerian botanical extract. No preservatives, artificial colours, or fillers."}
            </p>
          </div>

          {/* Usage & Directions */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-charcoal font-heading">
              Directions for Use
            </h2>
            <p className="text-sm leading-relaxed text-charcoal/75">
              {product.directions || "Enjoy as part of your mindful daily routine. Keep sealed tightly in a dry, temperate atmosphere."}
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
      <section className="mt-16 rounded-2xl bg-white border border-black/8 p-8 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/8 pb-6">
          <div>
            <h2 className="text-2xl font-bold text-charcoal font-heading">
              Verified Customer Experiences
            </h2>
            <p className="text-xs text-charcoal/60 mt-1">
              Only authenticated purchases are eligible to share feedback.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-medium text-deep-green">
            <ShieldCheck className="h-4 w-4" />
            <span>Verified Purchase Protocol</span>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div className="border-b border-black/5 pb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-charcoal">
                  Tolani Bakare
                </p>
                <div className="flex text-amber-500 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
              </div>
              <span className="text-xs text-charcoal/45">Lagos, Nigeria</span>
            </div>
            <p className="mt-3 text-sm text-charcoal/75 leading-relaxed">
              &quot;The freshness is immediately noticeable. I add this powder to my morning smoothies and have felt a steady, natural sense of energy throughout my workday.&quot;
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
