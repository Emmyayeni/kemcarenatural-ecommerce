import { NextRequest, NextResponse } from "next/server";
import { getPublishedProducts } from "@/repositories/product.repository";
import { PLACEHOLDER_PRODUCTS } from "@/config/brand-assets";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return NextResponse.json({ products: [] });
  }

  try {
    const dbProducts = await getPublishedProducts({
      search: query,
      limit: 5,
    });

    if (dbProducts.length > 0) {
      return NextResponse.json({
        products: dbProducts.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          basePrice: p.basePrice,
          salePrice: p.salePrice,
          imageUrl: p.images?.[0]?.url ?? null,
          categoryName: p.productCategories?.[0]?.category?.name ?? "Botanicals",
        })),
      });
    }
  } catch (error) {
    console.error("Live search error:", error);
  }

  // Fallback to placeholder products if DB is empty or unreachable
  const q = query.toLowerCase();
  const fallbackMatches = PLACEHOLDER_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  )
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      basePrice: p.basePrice,
      salePrice: p.salePrice,
      imageUrl: p.imageUrl,
      categoryName: p.category,
    }));

  return NextResponse.json({ products: fallbackMatches });
}
