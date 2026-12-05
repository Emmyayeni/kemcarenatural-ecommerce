import Link from "next/link";
import { requireAdmin } from "@/lib/permissions";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllArticlesAdmin } from "@/services/blog.service";
import {
  BlogTableClient,
  type AdminArticleRow,
} from "@/components/admin/BlogTableClient";

export const instant = false;

export default async function AdminBlogPage() {
  await requireAdmin();

  let displayArticles: AdminArticleRow[] = [];
  try {
    const raw = await getAllArticlesAdmin();
    displayArticles = raw.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      category: a.category?.name || "Botanical Journal",
      author: a.author?.name || "Kemcare Admin",
      views: a.viewsCount ?? 0,
      status: a.status,
      date: a.publishedAt
        ? new Date(a.publishedAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "Draft",
      isLive: true,
    }));
  } catch (err) {
    console.error("Failed to query live articles:", err);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Editorial CMS
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            The Kemcare Journal ({displayArticles.length})
          </h1>
          <p className="text-xs text-muted-grey">
            Create, edit, publish, and manage wellness essays in Neon PostgreSQL.
          </p>
        </div>

        <Link href="/admin/blog/new">
          <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            Write New Article
          </Button>
        </Link>
      </div>

      <BlogTableClient articles={displayArticles} />
    </div>
  );
}
