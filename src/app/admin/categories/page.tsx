import { requireAdmin } from "@/lib/permissions";
import { getAllCategoriesWithCount } from "@/services/product.service";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const instant = false;

export default async function AdminCategoriesPage() {
  await requireAdmin();

  let categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    productsCount: number;
  }> = [];

  try {
    const raw = await getAllCategoriesWithCount();
    categories = raw.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      productsCount: c.productsCount,
    }));
  } catch (err) {
    console.error("Failed to fetch live categories:", err);
  }

  return <CategoryManager initialCategories={categories} />;
}
