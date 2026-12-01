import { requireAdmin } from "@/lib/permissions";
import { getAllCategories } from "@/services/product.service";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const instant = false;

const defaultCategories = [
  {
    id: "cat-1",
    name: "Herbal Extracts & Powders",
    slug: "herbal-extracts",
    description: "Concentrated shade-dried extracts and single-origin powders.",
    productsCount: 1,
  },
  {
    id: "cat-2",
    name: "Natural Wellness Teas",
    slug: "natural-teas",
    description: "Wild herbal infusions crafted for calm, digestion and vitality.",
    productsCount: 1,
  },
  {
    id: "cat-3",
    name: "Pure Botanical Oils",
    slug: "botanical-oils",
    description: "Cold-pressed therapeutic seed and plant oils crafted in Nigeria.",
    productsCount: 1,
  },
  {
    id: "cat-4",
    name: "Organic Body & Balms",
    slug: "body-balms",
    description: "Restorative unrefined African butters and herbal botanical salves.",
    productsCount: 1,
  },
];

export default async function AdminCategoriesPage() {
  await requireAdmin();

  let categories: any[] = [];
  try {
    const raw = await getAllCategories();
    if (raw && raw.length > 0) {
      categories = raw.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        productsCount: 0,
      }));
    }
  } catch (err) {
    console.error("Failed to fetch live categories:", err);
  }

  const displayCategories =
    categories.length > 0 ? categories : defaultCategories;

  return <CategoryManager initialCategories={displayCategories} />;
}
