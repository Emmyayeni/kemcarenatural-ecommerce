import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { Plus, Search, Package, MoreHorizontal, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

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
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=300&q=80",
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
      "https://images.unsplash.com/photo-1608248597359-0a6042ef620e?auto=format&fit=crop&w=300&q=80",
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
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80",
  },
];

export default async function AdminProductsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Catalogue Management
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Products ({sampleProducts.length})
          </h1>
          <p className="text-xs text-muted-grey">
            Manage product descriptions, botanical ingredients, prices, and publishing status.
          </p>
        </div>

        <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
          <Plus className="h-3.5 w-3.5" />
          Add New Product
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-light-border bg-white p-4 shadow-2xs">
        <div className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            placeholder="Search by name, SKU..."
            className="w-full rounded-full border border-light-border bg-cream/40 pl-9 pr-4 py-2 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
        </div>

        <div className="flex items-center gap-2">
          <select className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest">
            <option value="">All Categories</option>
            <option value="herbal-extracts">Herbal Extracts</option>
            <option value="natural-teas">Natural Teas</option>
            <option value="botanical-oils">Botanical Oils</option>
            <option value="body-balms">Body & Balms</option>
          </select>

          <select className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest">
            <option value="">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Product</th>
                <th className="py-3.5 px-4 font-semibold">SKU</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold text-right">Price</th>
                <th className="py-3.5 px-4 font-semibold text-center">Stock</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {sampleProducts.map((p) => (
                <tr key={p.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sage/40 border border-light-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-charcoal truncate max-w-xs font-heading">
                          {p.name}
                        </p>
                        {p.featured && (
                          <span className="text-[10px] text-forest font-semibold">
                            ★ Featured on Homepage
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-muted-grey">{p.sku}</td>
                  <td className="py-3 px-4 text-charcoal">{p.category}</td>
                  <td className="py-3 px-4 text-right font-bold text-charcoal">
                    {formatPrice(p.salePrice ?? p.price)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                      {p.stock} units
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-1 text-muted-grey hover:bg-cream hover:text-charcoal"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
