import { requireAdmin } from "@/lib/permissions";
import { getAllArticleCategoriesAdmin } from "@/services/blog.service";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const instant = false;

export default async function NewArticlePage() {
  await requireAdmin();

  const categories = await getAllArticleCategoriesAdmin().catch(() => []);

  return (
    <div className="py-2">
      <ArticleForm
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
        }))}
      />
    </div>
  );
}
