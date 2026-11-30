import { requireAdmin } from "@/lib/permissions";
import { Plus, Tags, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const categories = [
  {
    name: "Herbal Extracts & Powders",
    slug: "herbal-extracts",
    productsCount: 1,
    desc: "Concentrated shade-dried extracts and single-origin powders.",
    status: "ACTIVE",
  },
  {
    name: "Natural Wellness Teas",
    slug: "natural-teas",
    productsCount: 1,
    desc: "Wild herbal infusions crafted for calm, digestion and vitality.",
    status: "ACTIVE",
  },
  {
    name: "Pure Botanical Oils",
    slug: "botanical-oils",
    productsCount: 1,
    desc: "Cold-pressed therapeutic seed and plant oils crafted in Nigeria.",
    status: "ACTIVE",
  },
  {
    name: "Organic Body & Balms",
    slug: "body-balms",
    productsCount: 1,
    desc: "Restorative unrefined African butters and herbal botanical salves.",
    status: "ACTIVE",
  },
];

export default async function AdminCategoriesPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Taxonomy Management
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Categories ({categories.length})
          </h1>
          <p className="text-xs text-muted-grey">
            Organize products into botanical categories and storefront filters.
          </p>
        </div>

        <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
          <Plus className="h-3.5 w-3.5" />
          Add Category
        </Button>
      </div>

      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Category Name</th>
                <th className="py-3.5 px-4 font-semibold">Slug</th>
                <th className="py-3.5 px-6 font-semibold">Description</th>
                <th className="py-3.5 px-4 font-semibold text-center">Products</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {categories.map((c) => (
                <tr key={c.slug} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3 px-6 font-bold text-charcoal font-heading">
                    {c.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-muted-grey">
                    {c.slug}
                  </td>
                  <td className="py-3 px-6 text-charcoal/75 max-w-xs truncate">
                    {c.desc}
                  </td>
                  <td className="py-3 px-4 text-center font-semibold text-charcoal">
                    {c.productsCount}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {c.status}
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
