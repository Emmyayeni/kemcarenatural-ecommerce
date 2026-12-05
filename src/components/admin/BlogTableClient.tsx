"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  EyeOff,
} from "lucide-react";
import {
  publishArticle,
  unpublishArticle,
  deleteArticle,
} from "@/services/blog.service";

export interface AdminArticleRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  author: string;
  views: number;
  status: string;
  date: string;
  isLive?: boolean;
}

export function BlogTableClient({
  articles,
}: {
  articles: AdminArticleRow[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((art) => {
      if (statusFilter && art.status !== statusFilter) return false;
      if (q) {
        const match =
          art.title.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q) ||
          art.author.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [articles, search, statusFilter]);

  const handleTogglePublish = async (art: AdminArticleRow) => {
    if (!art.isLive) return;
    setBusyId(art.id);
    try {
      if (art.status === "PUBLISHED") {
        await unpublishArticle(art.id);
      } else {
        await publishArticle(art.id);
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (art: AdminArticleRow) => {
    if (!art.isLive) return;
    if (!window.confirm(`Delete "${art.title}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(art.id);
    try {
      const res = await deleteArticle(art.id);
      if (!res.success && res.error) {
        alert(res.error);
      } else {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-light-border bg-white p-4 shadow-2xs">
        <div className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, category..."
            className="w-full rounded-full border border-light-border bg-cream/40 pl-9 pr-4 py-2 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
        </select>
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-muted-grey">
                    No articles match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((art) => (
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
                        {art.isLive && (
                          <>
                            <Link
                              href={`/admin/blog/${art.id}`}
                              className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-forest"
                              title="Edit Article"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              disabled={busyId === art.id}
                              onClick={() => handleTogglePublish(art)}
                              className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-charcoal disabled:opacity-50"
                              title={
                                art.status === "PUBLISHED"
                                  ? "Unpublish (Move to Draft)"
                                  : "Publish to Journal"
                              }
                            >
                              {art.status === "PUBLISHED" ? (
                                <EyeOff className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5 text-forest" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === art.id}
                              onClick={() => handleDelete(art)}
                              className="rounded-lg p-1.5 text-muted-grey hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              title="Delete Article"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
