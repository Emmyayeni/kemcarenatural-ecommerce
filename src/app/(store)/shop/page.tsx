import type { Metadata } from "next";
import Link from "next/link";
import {
  getPublishedProducts,
  getPublishedProductsCount,
  getAllCategories,
  type ProductSortOption,
} from "@/repositories/product.repository";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopMobileFilters } from "@/components/storefront/ShopMobileFilters";
import { ShopPagination } from "@/components/storefront/ShopPagination";
import { ScrollToTopButton } from "@/components/storefront/ScrollToTopButton";
import { PLACEHOLDER_PRODUCTS } from "@/config/brand-assets";
import {
  Search,
  SlidersHorizontal,
  X,
  Leaf,
  ChevronRight,
  RotateCcw,
  Check,
} from "lucide-react";

export const instant = false;

export const metadata: Metadata = {
  title: "Shop All Formulations",
  description:
    "Browse small-batch Nigerian herbal teas, pure moringa powder, cold-pressed botanical oils, and restorative shea balms.",
};

const PAGE_SIZE = 12;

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
    page?: string;
    inStock?: string;
  }>;
}

function buildShopHref(params: {
  category?: string;
  search?: string;
  sort?: string;
  page?: number;
  inStockOnly?: boolean;
}) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.search) sp.set("search", params.search);
  if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
  if (params.inStockOnly) sp.set("inStock", "1");
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

function normalizeSort(sort?: string): ProductSortOption {
  if (sort === "price_asc" || sort === "price_desc") {
    return sort;
  }
  return "newest";
}

function parsePage(page?: string): number {
  const parsed = Number.parseInt(page ?? "1", 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return parsed;
}

function toShopProduct(product: (typeof PLACEHOLDER_PRODUCTS)[number]) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    basePrice: product.basePrice,
    salePrice: product.salePrice,
    images: [{ url: product.imageUrl }],
    inventory: { availableQuantity: product.stock },
    productCategories: [
      { category: { name: product.category, slug: product.categorySlug } },
    ],
  };
}

type ShopProduct =
  | Awaited<ReturnType<typeof getPublishedProducts>>[number]
  | ReturnType<typeof toShopProduct>;

const SORT_LABELS: Record<ProductSortOption, string> = {
  newest: "Recommended",
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const activeCategory = params.category?.trim() || undefined;
  const searchQuery = params.search?.trim() || undefined;
  const activeSort = normalizeSort(params.sort);
  const requestedPage = parsePage(params.page);
  const inStockOnly = params.inStock === "1" || params.inStock === "true";

  let totalProducts = 0;
  let totalPages = 1;
  let currentPage = requestedPage;
  let productsList: ShopProduct[] = [];
  let categoriesList: Awaited<ReturnType<typeof getAllCategories>> = [];

  try {
    const [filteredCount, fetchedCategories] = await Promise.all([
      getPublishedProductsCount({
        categorySlug: activeCategory,
        search: searchQuery,
        inStockOnly,
      }),
      getAllCategories(),
    ]);

    categoriesList = fetchedCategories;
    totalProducts = filteredCount;

    if (filteredCount > 0) {
      totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
      currentPage = Math.min(requestedPage, totalPages);
      const offset = (currentPage - 1) * PAGE_SIZE;

      productsList = await getPublishedProducts({
        categorySlug: activeCategory,
        search: searchQuery,
        inStockOnly,
        sort: activeSort,
        limit: PAGE_SIZE,
        offset,
      });
    } else {
      // Only fall back to placeholder catalogue when database has no published products at all
      const totalDbProducts = await getPublishedProductsCount();
      if (totalDbProducts === 0) {
        const fallbackMatches = PLACEHOLDER_PRODUCTS.filter((p) => {
          if (activeCategory && p.categorySlug !== activeCategory) return false;
          if (inStockOnly && p.stock <= 0) return false;
          if (searchQuery) {
            const q = searchQuery.toLowerCase();
            if (
              !p.name.toLowerCase().includes(q) &&
              !p.category.toLowerCase().includes(q)
            ) {
              return false;
            }
          }
          return true;
        }).map(toShopProduct);

        if (activeSort === "price_asc") {
          fallbackMatches.sort(
            (a, b) => (a.salePrice ?? a.basePrice) - (b.salePrice ?? b.basePrice)
          );
        } else if (activeSort === "price_desc") {
          fallbackMatches.sort(
            (a, b) => (b.salePrice ?? b.basePrice) - (a.salePrice ?? a.basePrice)
          );
        }

        totalProducts = fallbackMatches.length;
        totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));
        currentPage = Math.min(requestedPage, totalPages);
        const offset = (currentPage - 1) * PAGE_SIZE;
        productsList = fallbackMatches.slice(offset, offset + PAGE_SIZE);
      }
    }
  } catch (error) {
    console.error("Error loading shop catalogue:", error);
    const fallbackMatches = PLACEHOLDER_PRODUCTS.filter((p) => {
      if (activeCategory && p.categorySlug !== activeCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    }).map(toShopProduct);

    totalProducts = fallbackMatches.length;
    totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));
    currentPage = Math.min(requestedPage, totalPages);
    const offset = (currentPage - 1) * PAGE_SIZE;
    productsList = fallbackMatches.slice(offset, offset + PAGE_SIZE);
  }

  const displayCategories =
    categoriesList.length > 0 ? categoriesList : DEFAULT_CATEGORIES;

  const activeCategoryObj = displayCategories.find(
    (c: { name: string; slug: string }) => c.slug === activeCategory
  );

  const hasActiveFilters = Boolean(
    activeCategory || searchQuery || activeSort !== "newest" || inStockOnly
  );

  const rangeStart = totalProducts === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(totalProducts, currentPage * PAGE_SIZE);

  return (
    <div className="min-h-full bg-ivory">
      {/* Editorial Shop Header */}
      <section className="border-b border-light-border/70 bg-white">
        <div className="mx-auto max-w-[1380px] px-4 py-7 sm:px-6 sm:py-10 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-1.5 text-xs text-muted-grey sm:mb-4"
          >
            <Link href="/" className="transition-colors hover:text-forest">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            {activeCategoryObj ? (
              <>
                <Link href="/shop" className="transition-colors hover:text-forest">
                  Shop
                </Link>
                <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                <span className="font-medium text-charcoal">
                  {activeCategoryObj.name}
                </span>
              </>
            ) : (
              <span className="font-medium text-charcoal">Shop</span>
            )}
          </nav>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div className="max-w-2xl space-y-1.5 sm:space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold sm:text-[11px]">
                <Leaf className="h-3.5 w-3.5 text-forest" />
                Kemcare Apothecary
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-charcoal sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] font-heading">
                {activeCategoryObj ? (
                  activeCategoryObj.name
                ) : (
                  <>
                    Our Botanical{" "}
                    <span className="font-serif italic font-normal text-forest">
                      Formulations
                    </span>
                  </>
                )}
              </h1>
              <p className="text-xs leading-relaxed text-muted-grey sm:text-sm lg:text-[15px]">
                Small-batch herbal teas, nutrient-dense powders, cold-pressed
                oils, and restorative body care crafted for everyday vitality.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start sm:self-end">
              <span className="inline-flex items-center rounded-full border border-light-border bg-ivory px-3.5 py-1.5 text-xs font-medium text-charcoal/80">
                {totalProducts === 0
                  ? "0 products"
                  : totalPages > 1
                  ? `${rangeStart}–${rangeEnd} of ${totalProducts} products`
                  : `${totalProducts} ${totalProducts === 1 ? "product" : "products"}`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalogue Area */}
      <section
        id="catalogue-top"
        className="mx-auto max-w-[1380px] scroll-mt-20 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:pb-20"
      >
        {/* Mobile Quick Horizontal Category Strip */}
        <nav
          aria-label="Quick category filter"
          className="-mx-3 mb-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Link
            href={buildShopHref({ search: searchQuery, sort: activeSort, inStockOnly })}
            aria-current={!activeCategory ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
              !activeCategory
                ? "bg-forest text-white shadow-xs"
                : "border border-light-border bg-white text-charcoal/80"
            }`}
          >
            All
          </Link>
          {displayCategories.map((cat: { name: string; slug: string }) => (
            <Link
              key={cat.slug}
              href={buildShopHref({
                category: cat.slug,
                search: searchQuery,
                sort: activeSort,
                inStockOnly,
              })}
              aria-current={activeCategory === cat.slug ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                activeCategory === cat.slug
                  ? "bg-forest text-white shadow-xs"
                  : "border border-light-border bg-white text-charcoal/80"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </nav>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-light-border/50 bg-white p-2.5 shadow-2xs sm:p-3.5 lg:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Desktop Category Pills */}
            <nav
              aria-label="Product categories"
              className="hidden flex-wrap items-center gap-1.5 sm:flex"
            >
              <Link
                href={buildShopHref({ search: searchQuery, sort: activeSort, inStockOnly })}
                aria-current={!activeCategory ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  !activeCategory
                    ? "bg-forest text-white shadow-xs"
                    : "border border-light-border bg-white text-charcoal/75 hover:border-forest/30 hover:text-forest"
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
                    inStockOnly,
                  })}
                  aria-current={activeCategory === cat.slug ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    activeCategory === cat.slug
                      ? "bg-forest text-white shadow-xs"
                      : "border border-light-border bg-white text-charcoal/75 hover:border-forest/30 hover:text-forest"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </nav>

            {/* Search + Sort / Mobile Filters Row */}
            <div className="flex items-center gap-2">
              <form
                method="GET"
                action="/shop"
                className="relative min-w-0 flex-1 sm:w-64 lg:w-64"
              >
                <input
                  type="search"
                  name="search"
                  defaultValue={searchQuery || ""}
                  placeholder="Search formulations..."
                  aria-label="Search products"
                  className="h-10 w-full rounded-full border border-light-border bg-ivory pl-9 pr-4 text-xs text-charcoal placeholder:text-muted-grey outline-none transition focus:border-forest/40 focus:bg-white focus:ring-2 focus:ring-forest/15 sm:text-sm"
                />
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-grey" />
                {activeCategory && (
                  <input type="hidden" name="category" value={activeCategory} />
                )}
                {activeSort !== "newest" && (
                  <input type="hidden" name="sort" value={activeSort} />
                )}
                {inStockOnly && (
                  <input type="hidden" name="inStock" value="1" />
                )}
              </form>

              <Link
                href={buildShopHref({
                  category: activeCategory,
                  search: searchQuery,
                  sort: activeSort,
                  inStockOnly: !inStockOnly,
                })}
                aria-pressed={inStockOnly}
                className={`hidden h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition sm:inline-flex ${
                  inStockOnly
                    ? "border-forest bg-forest text-white shadow-xs"
                    : "border-light-border bg-white text-charcoal/80 hover:border-forest/30 hover:text-forest"
                }`}
              >
                {inStockOnly && <Check className="h-3.5 w-3.5" />}
                <span>In stock</span>
              </Link>

              <ShopMobileFilters
                categories={displayCategories}
                activeCategory={activeCategory}
                activeSort={activeSort}
                searchQuery={searchQuery}
                inStockOnly={inStockOnly}
                totalCount={totalProducts}
              />

              <details className="group relative hidden shrink-0 sm:block">
                <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-light-border bg-white px-4 text-xs font-semibold text-charcoal transition hover:border-forest/30 hover:text-forest [&::-webkit-details-marker]:hidden">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-forest" />
                  <span>{SORT_LABELS[activeSort]}</span>
                </summary>
                <div className="absolute right-0 top-full z-20 mt-2 w-48 rounded-2xl border border-light-border bg-white p-1.5 shadow-xl shadow-charcoal/5">
                  {[
                    { label: "Recommended", value: "newest" },
                    { label: "Price: Low to High", value: "price_asc" },
                    { label: "Price: High to Low", value: "price_desc" },
                  ].map((option) => (
                    <Link
                      key={option.value}
                      href={buildShopHref({
                        category: activeCategory,
                        search: searchQuery,
                        sort: option.value,
                        inStockOnly,
                      })}
                      className={`block rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                        activeSort === option.value
                          ? "bg-sage/75 font-semibold text-forest"
                          : "text-charcoal/75 hover:bg-ivory hover:text-forest"
                      }`}
                    >
                      {option.label}
                    </Link>
                  ))}
                </div>
              </details>
            </div>
          </div>

          {/* Active Filters Summary Bar */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-light-border/70 pt-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 text-muted-grey">
                <span className="hidden sm:inline">Active:</span>
                {activeCategoryObj && (
                  <Link
                    href={buildShopHref({ search: searchQuery, sort: activeSort, inStockOnly })}
                    className="inline-flex items-center gap-1 rounded-full bg-sage/75 px-2.5 py-1 font-medium text-forest transition hover:bg-sage"
                  >
                    {activeCategoryObj.name}
                    <X className="h-3 w-3" />
                  </Link>
                )}
                {searchQuery && (
                  <Link
                    href={buildShopHref({ category: activeCategory, sort: activeSort, inStockOnly })}
                    className="inline-flex items-center gap-1 rounded-full bg-sage/75 px-2.5 py-1 font-medium text-forest transition hover:bg-sage"
                  >
                    &ldquo;{searchQuery}&rdquo;
                    <X className="h-3 w-3" />
                  </Link>
                )}
                {activeSort !== "newest" && (
                  <Link
                    href={buildShopHref({ category: activeCategory, search: searchQuery, inStockOnly })}
                    className="inline-flex items-center gap-1 rounded-full bg-sage/75 px-2.5 py-1 font-medium text-forest transition hover:bg-sage"
                  >
                    {SORT_LABELS[activeSort]}
                    <X className="h-3 w-3" />
                  </Link>
                )}
                {inStockOnly && (
                  <Link
                    href={buildShopHref({ category: activeCategory, search: searchQuery, sort: activeSort })}
                    className="inline-flex items-center gap-1 rounded-full bg-sage/75 px-2.5 py-1 font-medium text-forest transition hover:bg-sage"
                  >
                    In stock only
                    <X className="h-3 w-3" />
                  </Link>
                )}
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 font-medium text-charcoal/70 transition-colors hover:text-forest"
              >
                <RotateCcw className="h-3 w-3" />
                Reset all
              </Link>
            </div>
          )}
        </div>

        {/* Product Grid */}
        {productsList.length > 0 ? (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
              {productsList.map((product) => {
                const primaryImg =
                  product.images?.[0]?.url || "/images/moringa-powder.jpg";
                const secondaryImg = product.images?.[1]?.url;
                const categoryName =
                  product.productCategories?.[0]?.category?.name ||
                  "Natural Wellness";
                const availableStock =
                  product.inventory?.availableQuantity ?? 10;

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
                    secondaryImageUrl={secondaryImg}
                    stock={availableStock}
                    isAvailable={availableStock > 0}
                  />
                );
              })}
            </div>

            <ShopPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalProducts}
              pageSize={PAGE_SIZE}
              category={activeCategory}
              search={searchQuery}
              sort={activeSort}
              inStockOnly={inStockOnly}
            />
          </>
        ) : (
          <div className="mt-6 flex min-h-80 flex-col items-center justify-center rounded-2xl border border-light-border/50 bg-white px-6 py-16 text-center shadow-2xs">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sage/65 text-forest">
              <Leaf className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-charcoal font-heading">
              No formulations found
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-grey">
              We couldn&apos;t find any products matching your current filter or
              search term. Try exploring all our botanical offerings.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-deep-forest"
            >
              View All Products
            </Link>
          </div>
        )}
      </section>
      <ScrollToTopButton />
    </div>
  );
}
