import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedProducts, getAllCategories } from "@/repositories/product.repository";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopMobileFilters } from "@/components/storefront/ShopMobileFilters";
import { PLACEHOLDER_PRODUCTS } from "@/config/brand-assets";
import { Search, SlidersHorizontal, Leaf, X } from "lucide-react";

export const instant = false;

export const metadata: Metadata = {
  title: "Shop All Formulations",
  description:
    "Browse small-batch Nigerian herbal teas, pure moringa powder, cold-pressed botanical oils, and restorative shea balms.",
};

const DEFAULT_CATEGORIES = [
  { name: "Herbal Extracts", slug: "herbal-extracts" },
  { name: "Natural Teas", slug: "natural-teas" },
  { name: "Botanical Oils", slug: "botanical-oils" },
  { name: "Body & Balms", slug: "body-balms" },
];

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    sort?: string;
  }>;
}

function buildShopHref(params: {
  category?: string;
  search?: string;
  sort?: string;
}) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.search) sp.set("search", params.search);
  if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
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
  if (productsList.length === 0 && !activeCategory && !searchQuery) {
    productsList = PLACEHOLDER_PRODUCTS.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      basePrice: p.basePrice,
      salePrice: p.salePrice,
      images: [{ url: p.imageUrl }],
      inventory: { availableQuantity: p.stock },
      productCategories: [
        { category: { name: p.category, slug: p.categorySlug } },
      ],
    }));
  } else if (productsList.length === 0) {
    const fallbackMatches = PLACEHOLDER_PRODUCTS.filter((p) => {
      if (activeCategory && p.categorySlug !== activeCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase().trim();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    // Only use fallback products if the DB appears completely unseeded
    const allDbProducts = await getPublishedProducts().catch(() => []);
    if (allDbProducts.length === 0) {
      productsList = fallbackMatches.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        basePrice: p.basePrice,
        salePrice: p.salePrice,
        images: [{ url: p.imageUrl }],
        inventory: { availableQuantity: p.stock },
        productCategories: [
          { category: { name: p.category, slug: p.categorySlug } },
        ],
      }));
    }
  }

  const displayCategories =
    categoriesList.length > 0 ? categoriesList : DEFAULT_CATEGORIES;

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
              href={buildShopHref({ search: searchQuery, sort: activeSort })}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                !activeCategory
                  ? "bg-forest text-white"
                  : "bg-white text-charcoal border border-light-border hover:bg-sage/50"
              }`}
            >
              All Products
            </Link>

            {displayCategories.map((cat: { name: string; slug: string }) => (
              <Link
                key={cat.slug}
                href={buildShopHref({
                  category: cat.slug,
                  search: searchQuery,
                  sort: activeSort,
                })}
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
                aria-label="Search products"
                className="w-full rounded-full border border-light-border bg-white pl-9 pr-4 py-2 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
              {activeCategory && (
                <input type="hidden" name="category" value={activeCategory} />
              )}
              {activeSort !== "newest" && (
                <input type="hidden" name="sort" value={activeSort} />
              )}
            </form>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-charcoal/80 bg-white border border-light-border rounded-full px-4 py-2 shadow-2xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-forest" />
              <Link
                href={buildShopHref({
                  category: activeCategory,
                  search: searchQuery,
                  sort:
                    activeSort === "price_asc"
                      ? "price_desc"
                      : activeSort === "price_desc"
                      ? "newest"
                      : "price_asc",
                })}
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
            Showing <strong className="text-charcoal">{productsList.length}</strong>{" "}
            {productsList.length === 1 ? "item" : "items"}
          </span>
          {searchQuery && (
            <div className="flex items-center gap-2">
              <span>
                Searching for: &ldquo;<strong className="text-charcoal">{searchQuery}</strong>&rdquo;
              </span>
              <Link
                href={buildShopHref({
                  category: activeCategory,
                  sort: activeSort,
                })}
                aria-label="Clear search"
                className="inline-flex items-center gap-1 rounded-full border border-light-border bg-white px-2.5 py-0.5 text-[11px] font-medium text-charcoal hover:bg-sage/50 hover:text-forest transition-colors"
              >
                <X className="h-3 w-3" />
                Clear
              </Link>
            </div>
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
