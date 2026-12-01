import Link from "next/link";
import { requireAdmin } from "@/lib/permissions";
import { Plus, Eye, MoreHorizontal, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllArticlesAdmin } from "@/services/blog.service";

export const instant = false;

const sampleArticles = [
  {
    id: "art-1",
    title: "The Ancient Power of Moringa: Nigeria's Green Miracle for Modern Vitality",
    slug: "ancient-power-of-moringa",
    category: "Herbal Wisdom",
    author: "Kemcare Admin",
    views: 412,
    status: "PUBLISHED",
    date: "30 Nov 2026",
  },
  {
    id: "art-2",
    title: "Cold-Pressed Neem Oil: Ancient Apothecary for Troubled Skin",
    slug: "cold-pressed-neem-oil-benefits",
    category: "Natural Ingredients",
    author: "Kemcare Admin",
    views: 289,
    status: "PUBLISHED",
    date: "28 Nov 2026",
  },
  {
    id: "art-3",
    title: "Evening Tea Rituals: Lemongrass and Ginger for Digestive Calm",
    slug: "evening-tea-rituals",
    category: "Healthy Living",
    author: "Kemcare Admin",
    views: 198,
    status: "PUBLISHED",
    date: "25 Nov 2026",
  },
];

export default async function AdminBlogPage() {
  await requireAdmin();

  let liveArticles: any[] = [];
  try {
    const raw = await getAllArticlesAdmin();
    if (raw && raw.length > 0) {
      liveArticles = raw.map((a) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        category: "Botanical Journal",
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
      }));
    }
  } catch (err) {
    console.error("Failed to query live articles:", err);
  }

  const displayArticles =
    liveArticles.length > 0 ? liveArticles : sampleArticles;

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
            Only administrators can create, edit, schedule, and publish wellness essays.
          </p>
        </div>

        <Link href="/admin/blog/new">
          <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            Write New Article
          </Button>
        </Link>
      </div>

      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Article Title</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Author</th>
                <th className="py-3.5 px-4 font-semibold text-center">Views</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Published</th>
                <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {displayArticles.map((art) => (
                <tr key={art.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3 px-6">
                    <p className="font-bold text-charcoal font-heading max-w-md truncate">
                      {art.title}
                    </p>
                    <p className="text-[10px] text-muted-grey font-mono truncate max-w-sm">
                      /journal/{art.slug}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-charcoal">{art.category}</td>
                  <td className="py-3 px-4 text-muted-grey">{art.author}</td>
                  <td className="py-3 px-4 text-center font-mono text-muted-grey">
                    {art.views}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        art.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {art.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-muted-grey">
                    {art.date}
                  </td>
                  <td className="py-3 px-6 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {art.slug && (
                        <Link
                          href={`/journal/${art.slug}`}
                          target="_blank"
                          className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-charcoal"
                          title="View on Storefront"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        className="rounded-lg p-1 text-muted-grey hover:bg-cream hover:text-charcoal"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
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
