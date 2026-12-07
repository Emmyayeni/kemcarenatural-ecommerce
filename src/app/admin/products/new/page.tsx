import { requireAdmin } from "@/lib/permissions";
import { getAllCategories } from "@/services/product.service";
import { ProductForm } from "@/components/admin/ProductForm";

export const instant = false;

export default async function NewProductPage() {
  await requireAdmin();

  let categories: Awaited<ReturnType<typeof getAllCategories>> = [];
  try {
    categories = await getAllCategories();
  } catch (err) {
    console.error("Failed to load categories:", err);
  }

  return (
    <div className="py-2">
      <ProductForm
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
        }))}
      />
    </div>
  );
}
