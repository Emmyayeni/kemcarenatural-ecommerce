"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createArticle,
  updateArticle,
  CreateArticleInput,
} from "@/services/blog.service";

interface ArticleCategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface ArticleFormInitialData {
  id: string;
  title: string;
  excerpt?: string | null;
  content: string;
  featuredImage?: string | null;
  categoryId?: string | null;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export function ArticleForm({
  categories = [],
  initialData,
}: {
  categories?: ArticleCategoryOption[];
  initialData?: ArticleFormInitialData;
}) {
  const isEditing = Boolean(initialData);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [featuredImage, setFeaturedImage] = useState(
    initialData?.featuredImage ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId ?? categories[0]?.id ?? ""
  );
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">(
    initialData?.status === "DRAFT" ? "DRAFT" : "PUBLISHED"
  );
  const metaTitle = initialData?.metaTitle ?? "";
  const metaDescription = initialData?.metaDescription ?? "";

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    setError(null);

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowedTypes.includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError("Choose a JPEG, PNG, WebP, or AVIF image smaller than 8 MB.");
      return;
    }

    setIsUploading(true);
    setUploadProgress("Optimizing and uploading image...");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/blog/images", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json().catch(() => null)) as {
        url?: unknown;
        error?: string;
      } | null;

      if (!response.ok || typeof result?.url !== "string") {
        throw new Error(result?.error || `Could not upload ${file.name}.`);
      }

      setFeaturedImage(result.url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again."
      );
    } finally {
      setIsUploading(false);
      setUploadProgress("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Article title is required.");
      return;
    }

    if (!content.trim()) {
      setError("Article content cannot be empty.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: CreateArticleInput = {
        title: title.trim(),
        excerpt: excerpt.trim() || undefined,
        content: content.trim(),
        featuredImage: featuredImage.trim() || undefined,
        categoryId: categoryId || null,
        status,
        metaTitle: metaTitle.trim() || undefined,
        metaDescription: metaDescription.trim() || undefined,
      };

      const res =
        isEditing && initialData
          ? await updateArticle(initialData.id, payload)
          : await createArticle(payload);

      if (!res.success) {
        setError(
          res.error ||
            (isEditing ? "Failed to update article." : "Failed to create article.")
        );
        setIsSubmitting(false);
        return;
      }

      router.push("/admin/blog");
      router.refresh();
    } catch {
      setError("An unexpected error occurred while saving the article.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/blog"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-light-border bg-white text-charcoal hover:bg-cream/60 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-charcoal font-heading">
              {isEditing ? "Edit Blog Article" : "Write Blog Article"}
            </h1>
            <p className="text-xs text-muted-grey">
              {isEditing
                ? "Refine article copy, category, hero image, and publishing state."
                : "Educate customers on Nigerian botanical remedies, usage rituals, and wellness science."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/admin/blog">
            <Button variant="outline" size="sm" type="button">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting || isUploading}
            className="gap-2 shadow-xs"
          >
            <Save className="h-3.5 w-3.5" />
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Update Article"
              : status === "PUBLISHED"
              ? "Publish Article"
              : "Save Draft"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Title and Excerpt */}
        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Article Title <span className="text-red-500">*</span>
            </label>
            <Input
              required
              placeholder="e.g. The Science of Cold-Pressed Neem: Botanical Relief for Chronic Scalp & Skin Issues"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-base font-semibold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Short Summary / Excerpt
            </label>
            <textarea
              rows={2}
              placeholder="A concise synopsis to display in article cards on the storefront..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full rounded-xl border border-black/15 p-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
            />
          </div>

            {categories.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Blog Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Featured Hero Image
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  disabled={isUploading || isSubmitting}
                  onChange={handleImageUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  disabled={isUploading || isSubmitting}
                  onClick={() => imageInputRef.current?.click()}
                >
                  {isUploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  {isUploading
                    ? "Uploading..."
                    : featuredImage
                    ? "Replace image"
                    : "Upload image"}
                </Button>
                <span className="text-[11px] text-muted-grey">
                  JPEG, PNG, WebP, or AVIF up to 8 MB
                </span>
                {uploadProgress && (
                  <span role="status" className="text-[11px] text-forest">
                    {uploadProgress}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <Input
                  placeholder="Or paste image URL (https://... or /images/...)"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  disabled={isUploading || isSubmitting}
                />
              </div>

              {featuredImage && (
                <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-light-border bg-cream/30 p-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featuredImage}
                      alt="Featured hero preview"
                      className="h-14 w-24 shrink-0 rounded-lg border border-light-border object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                    <span className="truncate text-xs text-muted-grey">
                      {featuredImage}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={isUploading || isSubmitting}
                    onClick={() => setFeaturedImage("")}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-800 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              )}
            </div>
        </div>

        {/* Content Body */}
        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Article Body Content <span className="text-red-500">*</span>
            </h2>
            <span className="text-[11px] text-muted-grey">Markdown supported</span>
          </div>

          <textarea
            required
            rows={14}
            placeholder="Write your editorial article here. Use paragraphs, headers, and bullet points to guide the reader..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-black/15 p-4 text-sm font-normal text-charcoal leading-relaxed focus:outline-none focus:ring-2 focus:ring-forest font-mono"
          />
        </div>

        {/* Publishing Status */}
        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-charcoal font-heading">
            Publishing Status
          </h2>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-charcoal">
              <input
                type="radio"
                name="articleStatus"
                value="PUBLISHED"
                checked={status === "PUBLISHED"}
                onChange={() => setStatus("PUBLISHED")}
                className="text-forest focus:ring-forest"
              />
              Publish Immediately (Visible to Public)
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-charcoal">
              <input
                type="radio"
                name="articleStatus"
                value="DRAFT"
                checked={status === "DRAFT"}
                onChange={() => setStatus("DRAFT")}
                className="text-forest focus:ring-forest"
              />
              Save as Draft (Private)
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
