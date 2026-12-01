import { requireAdmin } from "@/lib/permissions";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const instant = false;

export default async function NewArticlePage() {
  await requireAdmin();

  return (
    <div className="py-2">
      <ArticleForm />
    </div>
  );
}
