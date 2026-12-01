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

const sampleProducts = [
  {
    id: "prod-1",
    name: "Kemcare Pure Moringa Leaf Powder",
    sku: "KEM-MOR-250G",
    category: "Herbal Extracts",
    price: 850000,
    salePrice: 750000,
    stock: 45,
    status: "PUBLISHED",
    featured: true,
    image:
      "/images/moringa-powder.jpg",
    slug: "kemcare-pure-moringa-leaf-powder",
  },
  {
    id: "prod-2",
    name: "Vitality Herbal Tea Infusion",
    sku: "KEM-TEA-20P",
    category: "Natural Teas",
    price: 650000,
    salePrice: null,
    stock: 60,
    status: "PUBLISHED",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=300&q=80",
    slug: "vitality-herbal-tea-infusion",
  },
  {
    id: "prod-3",
    name: "Organic Cold-Pressed Neem Oil",
    sku: "KEM-OIL-100ML",
    category: "Botanical Oils",
    price: 520000,
    salePrice: null,
    stock: 35,
    status: "PUBLISHED",
    featured: false,
    image:
      "/images/neem-oil.jpg",
    slug: "organic-cold-pressed-neem-oil",
  },
  {
    id: "prod-4",
    name: "Restorative African Shea & Calendula Butter",
    sku: "KEM-BTR-200G",
    category: "Body & Balms",
    price: 780000,
    salePrice: null,
    stock: 40,
    status: "PUBLISHED",
    featured: true,
    image:
      "/images/shea-balm.jpg",
    slug: "restorative-african-shea-calendula-butter",
  },
];

export default async function AdminProductsPage() {
  await requireAdmin();

  let liveProducts: any[] = [];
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

  const displayProducts =
    liveProducts.length > 0 ? liveProducts : sampleProducts;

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
        products={
          displayProducts.map((p) => ({
            ...p,
            categorySlug: p.categorySlug ?? p.category.toLowerCase().replace(/\s+/g, "-"),
          })) as AdminProductRow[]
        }
      />
    </div>
  );
}
