import Link from "next/link";
import { requireAdmin } from "@/lib/permissions";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllProductsAdmin } from "@/services/product.service";
import {
  ProductsTableClient,
  type AdminProductRow,
} from "@/components/admin/ProductsTableClient";

export const instant = false;

export default async function AdminProductsPage() {
  await requireAdmin();

  let liveProducts: AdminProductRow[] = [];
  try {
    const raw = await getAllProductsAdmin();
    if (raw && raw.length > 0) {
      liveProducts = raw.map((p) => {
        const primaryImage =
          p.images?.[0]?.url ||
          "/images/moringa-powder.jpg";
        const catName =
          p.productCategories?.[0]?.category?.name || "Uncategorized";
        const catSlug =
          p.productCategories?.[0]?.category?.slug || "uncategorized";
        const stockCount = p.inventory?.availableQuantity ?? 0;

        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          category: catName,
          categorySlug: catSlug,
          price: p.basePrice,
          salePrice: p.salePrice,
          stock: stockCount,
          status: p.isPublished ? "PUBLISHED" : "DRAFT",
          featured: p.isFeatured,
          image: primaryImage,
          slug: p.slug,
          isLive: true,
        };
      });
    }
  } catch (err) {
    console.error("Failed to query live products:", err);
  }

  const displayProducts = liveProducts;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Catalogue Management
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Products ({displayProducts.length})
          </h1>
          <p className="text-xs text-muted-grey">
            Manage product descriptions, botanical ingredients, prices, and publishing status.
          </p>
        </div>

        <Link href="/admin/products/new">
          <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            Add New Product
          </Button>
        </Link>
      </div>

      <ProductsTableClient
        products={displayProducts}
      />
    </div>
  );
}
