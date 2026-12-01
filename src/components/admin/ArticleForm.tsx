"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, FileText, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createArticle, CreateArticleInput } from "@/services/blog.service";

export function ArticleForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("PUBLISHED");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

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
        status,
        metaTitle: metaTitle.trim() || undefined,
        metaDescription: metaDescription.trim() || undefined,
      };

      const res = await createArticle(payload);

      if (!res.success) {
        setError(res.error || "Failed to create article.");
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
              Write Journal Article
            </h1>
            <p className="text-xs text-muted-grey">
              Educate customers on Nigerian botanical remedies, usage rituals, and wellness science.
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
            disabled={isSubmitting}
            className="gap-2 shadow-xs"
          >
            <Save className="h-3.5 w-3.5" />
            {isSubmitting ? "Publishing..." : status === "PUBLISHED" ? "Publish Article" : "Save Draft"}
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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-charcoal/70">
              Featured Hero Image URL
            </label>
            <Input
              placeholder="https://images.unsplash.com/... or /images/..."
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
            />
            {featuredImage && (
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-light-border bg-cream/30 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredImage}
                  alt="Preview"
                  className="h-12 w-20 rounded object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
                <span className="text-xs text-muted-grey truncate">{featuredImage}</span>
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
