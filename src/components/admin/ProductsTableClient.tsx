"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Eye, CheckCircle2, EyeOff, Pencil, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import {
  toggleProductPublish,
  deleteProduct,
} from "@/services/product.service";

export interface AdminProductRow {
  id: string;
  name: string;
  sku: string;
  category: string;
  categorySlug: string;
  price: number;
  salePrice: number | null;
  stock: number;
  status: string;
  featured: boolean;
  image: string;
  slug: string;
  isLive?: boolean;
}

export function ProductsTableClient({
  products,
}: {
  products: AdminProductRow[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      if (p.categorySlug && p.category) {
        map.set(p.categorySlug, p.category);
      }
    }
    return Array.from(map.entries());
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.categorySlug !== categoryFilter) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (q) {
        const match =
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleTogglePublish = async (p: AdminProductRow) => {
    if (!p.isLive) return;
    setTogglingId(p.id);
    try {
      await toggleProductPublish(p.id, p.status !== "PUBLISHED");
      router.refresh();
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (p: AdminProductRow) => {
    if (!p.isLive) return;
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setDeletingId(p.id);
    try {
      const res = await deleteProduct(p.id);
      if (!res.success && res.error) {
        alert(res.error);
      } else {
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-light-border bg-white p-4 shadow-2xs">
        <div className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU..."
            className="w-full rounded-full border border-light-border bg-cream/40 pl-9 pr-4 py-2 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
          >
            <option value="">All Categories</option>
            {categories.map(([slug, name]) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>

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
      </div>

      {/* Products Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Product</th>
                <th className="py-3.5 px-4 font-semibold">SKU</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold text-right">Price</th>
                <th className="py-3.5 px-4 font-semibold text-center">Stock</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-muted-grey">
                    No products match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-cream/40 transition-colors">
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sage/40 border border-light-border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-charcoal truncate max-w-xs font-heading">
                            {p.name}
                          </p>
                          {p.featured && (
                            <span className="text-[10px] text-forest font-semibold">
                              ★ Featured on Homepage
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-muted-grey">{p.sku}</td>
                    <td className="py-3 px-4 text-charcoal">{p.category}</td>
                    <td className="py-3 px-4 text-right font-bold text-charcoal">
                      {formatPrice(p.salePrice ?? p.price)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          p.status === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {p.slug && (
                          <Link
                            href={`/product/${p.slug}`}
                            target="_blank"
                            className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-charcoal"
                            title="View on Storefront"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {p.isLive && (
                          <>
                            <Link
                              href={`/admin/products/${p.id}`}
                              className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-forest"
                              title="Edit Product"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              disabled={togglingId === p.id}
                              onClick={() => handleTogglePublish(p)}
                              className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-charcoal disabled:opacity-50"
                              title={
                                p.status === "PUBLISHED"
                                  ? "Unpublish (Move to Draft)"
                                  : "Publish to Storefront"
                              }
                            >
                              {p.status === "PUBLISHED" ? (
                                <EyeOff className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5 text-forest" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === p.id}
                              onClick={() => handleDelete(p)}
                              className="rounded-lg p-1.5 text-muted-grey hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              title="Delete Product"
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
