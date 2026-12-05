import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/permissions";
import {
  getAllArticleCategoriesAdmin,
  getArticleByIdAdmin,
} from "@/services/blog.service";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const instant = false;

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [article, categories] = await Promise.all([
    getArticleByIdAdmin(id),
    getAllArticleCategoriesAdmin().catch(() => []),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <div className="py-2">
      <ArticleForm
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
        }))}
        initialData={{
          id: article.id,
          title: article.title,
          excerpt: article.excerpt,
          content: article.content,
          featuredImage: article.featuredImage,
          categoryId: article.categoryId,
          status: article.status,
          metaTitle: article.metaTitle,
          metaDescription: article.metaDescription,
        }}
      />
    </div>
  );
}
