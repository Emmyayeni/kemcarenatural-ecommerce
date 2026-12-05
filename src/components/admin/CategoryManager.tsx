"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCategory, deleteCategory } from "@/services/product.service";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productsCount?: number;
}

export function CategoryManager({
  initialCategories,
}: {
  initialCategories: CategoryItem[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (cat: CategoryItem) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setDeletingId(cat.id);
    try {
      const res = await deleteCategory(cat.id);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        router.refresh();
      } else if (res.error) {
        alert(res.error);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await createCategory({
        name: name.trim(),
        description: description.trim() || undefined,
      });

      if (!res.success) {
        setError(res.error || "Failed to create category.");
        setIsSubmitting(false);
        return;
      }

      setCategories([
        ...categories,
        {
          id: res.categoryId!,
          name: name.trim(),
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          description: description.trim() || null,
          productsCount: 0,
        },
      ]);

      setName("");
      setDescription("");
      setShowModal(false);
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Taxonomy Management
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Categories ({categories.length})
          </h1>
          <p className="text-xs text-muted-grey">
            Organize products into botanical categories and storefront filters.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setShowModal(true)}
          className="gap-1.5 self-start sm:self-auto shadow-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Category
        </Button>
      </div>

      {/* Categories Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Category Name</th>
                <th className="py-3.5 px-4 font-semibold">Slug</th>
                <th className="py-3.5 px-6 font-semibold">Description</th>
                <th className="py-3.5 px-4 font-semibold text-center">Products</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted-grey">
                    No categories created yet.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-cream/40 transition-colors">
                    <td className="py-3.5 px-6">
                      <p className="font-bold text-charcoal font-heading">
                        {cat.name}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-muted-grey">
                      {cat.slug}
                    </td>
                    <td className="py-3.5 px-6 text-charcoal max-w-sm truncate">
                      {cat.description || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-charcoal">
                      {cat.productsCount ?? 0}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        ACTIVE
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        disabled={deletingId === cat.id}
                        onClick={() => handleDelete(cat)}
                        title="Delete Category"
                        className="rounded-lg p-1.5 text-muted-grey hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-light-border pb-3">
              <h2 className="text-lg font-bold text-charcoal font-heading">
                New Category
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-muted-grey hover:bg-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="e.g. Therapeutic Balms & Salves"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Targeted botanical remedies for restorative hydration and daily skin nourishment..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-black/15 p-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-light-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  {isSubmitting ? "Creating..." : "Create Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
