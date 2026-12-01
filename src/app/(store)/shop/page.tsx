import Link from "next/link";
import { getPublishedProducts, getAllCategories } from "@/repositories/product.repository";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopMobileFilters } from "@/components/storefront/ShopMobileFilters";
import { Search, SlidersHorizontal, Leaf, Check } from "lucide-react";

export const instant = false;

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    sort?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const activeCategory = params.category;
  const searchQuery = params.search;
  const activeSort = params.sort || "newest";

  let productsList: any[] = [];
  let categoriesList: any[] = [];

  try {
    [productsList, categoriesList] = await Promise.all([
      getPublishedProducts({
        categorySlug: activeCategory,
        search: searchQuery,
      }),
      getAllCategories(),
    ]);
  } catch (error) {
    console.error("Error loading shop catalogue:", error);
  }

  // Graceful fallback for initial zero-database state
  if (productsList.length === 0) {
    const fallbackProducts = [
      {
        id: "prod-1",
        name: "Kemcare Pure Moringa Leaf Powder",
        slug: "kemcare-pure-moringa-leaf-powder",
        basePrice: 850000,
        salePrice: 750000,
        images: [{ url: "/images/moringa-powder.jpg" }],
        inventory: { availableQuantity: 45 },
        productCategories: [
          { category: { name: "Herbal Extracts", slug: "herbal-extracts" } },
        ],
      },
      {
        id: "prod-2",
        name: "Vitality Herbal Tea Infusion",
        slug: "vitality-herbal-tea-infusion",
        basePrice: 650000,
        salePrice: null,
        images: [
          {
            url: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
          },
        ],
        inventory: { availableQuantity: 60 },
        productCategories: [
          { category: { name: "Natural Teas", slug: "natural-teas" } },
        ],
      },
      {
        id: "prod-3",
        name: "Organic Cold-Pressed Neem Oil",
        slug: "organic-cold-pressed-neem-oil",
        basePrice: 520000,
        salePrice: null,
        images: [{ url: "/images/neem-oil.jpg" }],
        inventory: { availableQuantity: 35 },
        productCategories: [
          { category: { name: "Botanical Oils", slug: "botanical-oils" } },
        ],
      },
      {
        id: "prod-4",
        name: "Restorative African Shea & Calendula Butter",
        slug: "restorative-african-shea-calendula-butter",
        basePrice: 780000,
        salePrice: null,
        images: [{ url: "/images/shea-balm.jpg" }],
        inventory: { availableQuantity: 40 },
        productCategories: [
          { category: { name: "Body & Balms", slug: "body-balms" } },
        ],
      },
    ];

    productsList = fallbackProducts.filter((p) => {
      if (activeCategory) {
        const catSlug = p.productCategories?.[0]?.category?.slug;
        if (catSlug !== activeCategory) return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase().trim();
        const catName = p.productCategories?.[0]?.category?.name?.toLowerCase() || "";
        if (!p.name.toLowerCase().includes(q) && !catName.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }

  // Client sorting
  if (activeSort === "price_asc") {
    productsList.sort(
      (a, b) => (a.salePrice ?? a.basePrice) - (b.salePrice ?? b.basePrice)
    );
  } else if (activeSort === "price_desc") {
    productsList.sort(
      (a, b) => (b.salePrice ?? b.basePrice) - (a.salePrice ?? a.basePrice)
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header & Page Title */}
      <div className="max-w-2xl space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          Botanical Apothecary
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
          All Wellness Formulations
        </h1>
        <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed">
          Hand-selected natural formulations, unrefined butters, pure powders,
          and therapeutic herbal infusions.
        </p>
      </div>

      {/* Filter, Count & Search Controls */}
      <div className="mt-8 flex flex-col gap-4 border-b border-light-border pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Desktop Category Pills */}
          <div className="hidden sm:flex flex-wrap items-center gap-2">
            <Link
              href="/shop"
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                !activeCategory
                  ? "bg-forest text-white"
                  : "bg-white text-charcoal border border-light-border hover:bg-sage/50"
              }`}
            >
              All Products
            </Link>

            {[
              { name: "Herbal Extracts", slug: "herbal-extracts" },
              { name: "Natural Teas", slug: "natural-teas" },
              { name: "Botanical Oils", slug: "botanical-oils" },
              { name: "Body & Balms", slug: "body-balms" },
            ].map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  activeCategory === cat.slug
                    ? "bg-forest text-white"
                    : "bg-white text-charcoal border border-light-border hover:bg-sage/50"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {/* Mobile Filter Drawer Trigger */}
          <div className="flex items-center justify-between sm:hidden">
            <ShopMobileFilters
              activeCategory={activeCategory}
              activeSort={activeSort}
              searchQuery={searchQuery}
              totalCount={productsList.length}
            />
            <span className="text-xs text-muted-grey font-medium">
              {productsList.length} products
            </span>
          </div>

          {/* Desktop Search & Sort */}
          <div className="flex items-center gap-3">
            <form method="GET" action="/shop" className="relative flex-1 sm:w-64">
              <input
                type="text"
                name="search"
                defaultValue={searchQuery || ""}
                placeholder="Search herbs, oils..."
                className="w-full rounded-full border border-light-border bg-white pl-9 pr-4 py-2 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
              {activeCategory && (
                <input type="hidden" name="category" value={activeCategory} />
              )}
            </form>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-charcoal/80 bg-white border border-light-border rounded-full px-4 py-2 shadow-2xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-forest" />
              <Link
                href={`/shop?${new URLSearchParams({
                  ...(activeCategory ? { category: activeCategory } : {}),
                  ...(searchQuery ? { search: searchQuery } : {}),
                  sort:
                    activeSort === "price_asc"
                      ? "price_desc"
                      : activeSort === "price_desc"
                      ? "newest"
                      : "price_asc",
                }).toString()}`}
                className="hover:text-forest"
              >
                Sort:{" "}
                {activeSort === "price_asc"
                  ? "₦ Low to High"
                  : activeSort === "price_desc"
                  ? "₦ High to Low"
                  : "Newest Arrivals"}
              </Link>
            </div>
          </div>
        </div>

        {/* Product Count & Active Filters Indicator */}
        <div className="hidden sm:flex items-center justify-between text-xs text-muted-grey pt-1">
          <span>
            Showing <strong className="text-charcoal">{productsList.length}</strong> items
          </span>
          {searchQuery && (
            <span>
              Searching for: &ldquo;<strong className="text-charcoal">{searchQuery}</strong>&rdquo;
            </span>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {productsList.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {productsList.map((product) => {
            const primaryImg =
              product.imageUrl ||
              product.images?.[0]?.url ||
              "/images/moringa-powder.jpg";
            const categoryName =
              product.category ||
              product.productCategories?.[0]?.category?.name ||
              "Natural Wellness";
            const availableStock =
              product.stock ?? product.inventory?.availableQuantity ?? 10;

            return (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                categoryName={categoryName}
                basePrice={product.basePrice}
                salePrice={product.salePrice}
                imageUrl={primaryImg}
                stock={availableStock}
                isAvailable={availableStock > 0}
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center justify-center rounded-3xl border border-dashed border-light-border bg-white p-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage text-forest mb-4">
            <Leaf className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-charcoal font-heading">
            No formulations found
          </h2>
          <p className="mt-1 max-w-sm text-xs sm:text-sm text-muted-grey">
            We couldn&apos;t find any botanicals matching your query or filter.
          </p>
          <Link
            href="/shop"
            className="mt-6 rounded-full bg-forest px-6 py-2.5 text-xs font-semibold text-white hover:bg-deep-forest transition-colors shadow-xs"
          >
            Clear all filters
          </Link>
        </div>
      )}
    </div>
  );
}
