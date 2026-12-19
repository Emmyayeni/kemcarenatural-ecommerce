import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/permissions";
import {
  getAllCategories,
  getProductByIdAdmin,
} from "@/services/product.service";
import { ProductForm } from "@/components/admin/ProductForm";

export const instant = false;

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [product, categories] = await Promise.all([
    getProductByIdAdmin(id),
    getAllCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="py-2">
      <ProductForm
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
        }))}
        initialData={{
          id: product.id,
          name: product.name,
          sku: product.sku,
          categoryIds: product.productCategories
            ?.map((item) => item.category?.id)
            .filter((id): id is string => Boolean(id)) ?? [],
          shortDescription: product.shortDescription,
          description: product.description,
          ingredients: product.ingredients,
          directions: product.directions,
          benefits: product.benefits,
          basePrice: product.basePrice,
          salePrice: product.salePrice,
          costPrice: product.costPrice,
          initialStock: product.inventory?.availableQuantity ?? 0,
          lowStockThreshold: product.inventory?.lowStockThreshold ?? 10,
          imageUrl: product.images?.[0]?.url ?? "",
          imageUrls: product.images.map((image) => image.url),
          isPublished: product.isPublished,
          isFeatured: product.isFeatured,
          metaTitle: product.metaTitle,
          metaDescription: product.metaDescription,
        }}
      />
    </div>
  );
}
