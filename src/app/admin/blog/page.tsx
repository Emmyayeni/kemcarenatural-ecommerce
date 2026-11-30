import { requireAdmin } from "@/lib/permissions";
import { Plus, FileText, Eye, Edit3, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const articlesList = [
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Editorial CMS
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            The Kemcare Journal ({articlesList.length})
          </h1>
          <p className="text-xs text-muted-grey">
            Only administrators can create, edit, schedule, and publish wellness essays.
          </p>
        </div>

        <Button size="sm" className="gap-1.5 self-start sm:self-auto shadow-xs">
          <Plus className="h-3.5 w-3.5" />
          Write New Article
        </Button>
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
              {articlesList.map((art) => (
                <tr key={art.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-charcoal font-heading max-w-sm truncate">
                    {art.title}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-semibold text-deep-forest">
                      {art.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-muted-grey">{art.author}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-charcoal">
                    {art.views}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {art.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-muted-grey">
                    {art.date}
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-charcoal"
                      title="Edit article"
                    >
                      <Edit3 className="h-4 w-4" />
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
