import Link from "next/link";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

interface ShopPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  category?: string;
  search?: string;
  sort?: string;
  inStockOnly?: boolean;
}

function buildPageHref(params: {
  page: number;
  category?: string;
  search?: string;
  sort?: string;
  inStockOnly?: boolean;
}) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.search) sp.set("search", params.search);
  if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
  if (params.inStockOnly) sp.set("inStock", "1");
  if (params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/shop?${qs}#catalogue-top` : "/shop#catalogue-top";
}

function getPageNumbers(currentPage: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function ShopPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  category,
  search,
  sort,
  inStockOnly,
}: ShopPaginationProps) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);
  const pageItems = getPageNumbers(currentPage, totalPages);

  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav
      aria-label="Shop pagination"
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-light-border/75 pt-6 sm:mt-12 sm:flex-row"
    >
      <p className="text-xs text-muted-grey">
        Showing{" "}
        <span className="font-semibold text-charcoal">
          {startItem}–{endItem}
        </span>{" "}
        of <span className="font-semibold text-charcoal">{totalItems}</span>{" "}
        {totalItems === 1 ? "product" : "products"}
      </p>

      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
        {/* Previous */}
        {hasPrev ? (
          <Link
            href={buildPageHref({ page: currentPage - 1, category, search, sort, inStockOnly })}
            rel="prev"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-light-border bg-white px-4 text-xs font-semibold text-charcoal transition-all hover:border-forest/35 hover:bg-sage/40 hover:text-forest"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-10 cursor-not-allowed items-center gap-1.5 rounded-full border border-light-border/60 bg-ivory px-4 text-xs font-semibold text-muted-grey/60"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </span>
        )}

        {/* Mobile compact indicator */}
        <span className="text-xs font-medium text-charcoal/80 sm:hidden">
          Page <span className="font-semibold text-forest">{currentPage}</span> of{" "}
          {totalPages}
        </span>

        {/* Desktop numbered pages */}
        <div className="hidden items-center gap-1 sm:flex">
          {pageItems.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="flex h-10 w-8 items-center justify-center text-muted-grey"
              >
                <MoreHorizontal className="h-4 w-4" />
              </span>
            ) : item === currentPage ? (
              <span
                key={item}
                aria-current="page"
                className="flex h-10 min-w-10 items-center justify-center rounded-full bg-forest px-3 text-xs font-bold text-white shadow-xs"
              >
                {item}
              </span>
            ) : (
              <Link
                key={item}
                href={buildPageHref({ page: item, category, search, sort, inStockOnly })}
                aria-label={`Go to page ${item}`}
                className="flex h-10 min-w-10 items-center justify-center rounded-full border border-transparent px-3 text-xs font-semibold text-charcoal/80 transition-all hover:border-light-border hover:bg-white hover:text-forest"
              >
                {item}
              </Link>
            )
          )}
        </div>

        {/* Next */}
        {hasNext ? (
          <Link
            href={buildPageHref({ page: currentPage + 1, category, search, sort, inStockOnly })}
            rel="next"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-light-border bg-white px-4 text-xs font-semibold text-charcoal transition-all hover:border-forest/35 hover:bg-sage/40 hover:text-forest"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-10 cursor-not-allowed items-center gap-1.5 rounded-full border border-light-border/60 bg-ivory px-4 text-xs font-semibold text-muted-grey/60"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
