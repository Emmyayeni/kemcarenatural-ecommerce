"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createProduct,
  updateProduct,
  CreateProductInput,
} from "@/services/product.service";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface ProductFormInitialData {
  id: string;
  name: string;
  sku: string;
  categoryId?: string | null;
  categoryIds?: string[];
  shortDescription?: string | null;
  description?: string | null;
  ingredients?: string | null;
  directions?: string | null;
  benefits?: string | null;
  basePrice: number;
  salePrice?: number | null;
  costPrice?: number | null;
  initialStock: number;
  lowStockThreshold: number;
  imageUrl?: string | null;
  imageUrls?: string[];
  isPublished: boolean;
  isFeatured: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export function ProductForm({
  categories = [],
  initialData,
}: {
  categories: CategoryOption[];
  initialData?: ProductFormInitialData;
}) {
  const isEditing = Boolean(initialData);
  const router = useRouter();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState(initialData?.name ?? "");
  const [sku, setSku] = useState(initialData?.sku ?? "");
  const [categoryIds, setCategoryIds] = useState<string[]>(
    initialData?.categoryIds ??
      (initialData?.categoryId
        ? [initialData.categoryId]
        : categories[0]?.id
          ? [categories[0].id]
          : [])
  );
  const [shortDescription, setShortDescription] = useState(
    initialData?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [ingredients, setIngredients] = useState(initialData?.ingredients ?? "");
  const [directions, setDirections] = useState(initialData?.directions ?? "");
  const [benefits, setBenefits] = useState(initialData?.benefits ?? "");
  const [priceNaira, setPriceNaira] = useState(
    initialData ? String(initialData.basePrice / 100) : ""
  );
  const [salePriceNaira, setSalePriceNaira] = useState(
    initialData?.salePrice ? String(initialData.salePrice / 100) : ""
  );
  const [costPriceNaira, setCostPriceNaira] = useState(
    initialData?.costPrice ? String(initialData.costPrice / 100) : ""
  );
  const [initialStock, setInitialStock] = useState(
    initialData ? String(initialData.initialStock) : "50"
  );
  const [lowStockThreshold, setLowStockThreshold] = useState(
    initialData ? String(initialData.lowStockThreshold) : "10"
  );
  const [imageUrls, setImageUrls] = useState(
    initialData?.imageUrls?.length
      ? initialData.imageUrls
      : initialData?.imageUrl
      ? [initialData.imageUrl]
      : []
  );
  const [isPublished, setIsPublished] = useState(
    initialData?.isPublished ?? true
  );
  const [isFeatured, setIsFeatured] = useState(
    initialData?.isFeatured ?? false
  );
  const metaTitle = initialData?.metaTitle ?? "";
  const metaDescription = initialData?.metaDescription ?? "";

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setError(null);

    if (files.length === 0) return;
    if (files.length + imageUrls.length > 8) {
      setError("A product can have up to 8 images.");
      return;
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    const invalidFile = files.find(
      (file) => !allowedTypes.includes(file.type) || file.size > 8 * 1024 * 1024
    );
    if (invalidFile) {
      setError("Choose JPEG, PNG, WebP, or AVIF images smaller than 8 MB each.");
      return;
    }

    setIsUploading(true);
    try {
      for (const [index, file] of files.entries()) {
        setUploadProgress(`Optimizing and uploading ${index + 1} of ${files.length}...`);
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch("/api/admin/products/images", {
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
        const uploadedUrl = result.url;
        setImageUrls((current) => [...current, uploadedUrl]);
      }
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

  // Auto-generate SKU when name changes if SKU is empty
  const handleNameChange = (val: string) => {
    setName(val);
    if (!sku) {
      const generated =
        "KEM-" +
        val
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "")
          .slice(0, 6) +
          "-" +
          Math.floor(100 + Math.random() * 900);
      setSku(generated);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const basePriceKobo = Math.round(parseFloat(priceNaira || "0") * 100);
    if (basePriceKobo <= 0) {
      setError("Please enter a valid base price in Naira.");
      return;
    }

    const salePriceKobo = salePriceNaira
      ? Math.round(parseFloat(salePriceNaira) * 100)
      : isEditing
      ? null
      : undefined;

    const costPriceKobo = costPriceNaira
      ? Math.round(parseFloat(costPriceNaira) * 100)
      : isEditing
      ? null
      : undefined;

    setIsSubmitting(true);

    try {
      const payload: CreateProductInput = {
        name,
        sku: sku.trim().toUpperCase(),
        categoryIds,
        shortDescription: shortDescription || undefined,
        description: description || undefined,
        ingredients: ingredients || undefined,
        directions: directions || undefined,
        benefits: benefits || undefined,
        basePrice: basePriceKobo,
        salePrice: salePriceKobo,
        costPrice: costPriceKobo,
        initialStock: parseInt(initialStock || "0", 10),
        lowStockThreshold: parseInt(lowStockThreshold || "5", 10),
        imageUrl: imageUrls[0] || undefined,
        imageUrls,
        isPublished,
        isFeatured,
        metaTitle: metaTitle || undefined,
        metaDescription: metaDescription || undefined,
      };

      const res = isEditing && initialData
        ? await updateProduct(initialData.id, payload)
        : await createProduct(payload);

      if (!res.success) {
        setError(
          res.error ||
            (isEditing ? "Failed to update product." : "Failed to create product.")
        );
        setIsSubmitting(false);
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("An unexpected error occurred while saving.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-light-border bg-white text-charcoal hover:bg-cream/60 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-charcoal font-heading">
              {isEditing ? "Edit Botanical Product" : "New Botanical Product"}
            </h1>
            <p className="text-xs text-muted-grey">
              {isEditing
                ? "Update formulation details, pricing, stock, and visibility."
                : "Add a new formulation or remedy to the apothecary catalogue."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/admin/products">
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
              ? "Update Product"
              : "Save Product"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (Main Information) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Details */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Product Overview
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Product Name <span className="text-red-500">*</span>
              </label>
              <Input
                required
                placeholder="e.g. Kemcare Pure Moringa Leaf Powder"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  SKU Identifier <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="e.g. KEM-MOR-250G"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="font-mono text-xs uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Categories
                </label>
                <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-black/15 bg-white p-3">
                  {categories.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 text-xs text-charcoal"
                    >
                      <input
                        type="checkbox"
                        checked={categoryIds.includes(c.id)}
                        onChange={(event) =>
                          setCategoryIds((current) =>
                            event.target.checked
                              ? Array.from(new Set([...current, c.id]))
                              : current.filter((id) => id !== c.id)
                          )
                        }
                        className="h-4 w-4 rounded border-black/20 text-forest focus:ring-forest"
                      />
                      {c.name}
                    </label>
                  ))}
                  {categories.length === 0 && (
                    <span className="text-xs text-muted-grey">
                      No categories available.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Short Subtitle / Tagline
              </label>
              <Input
                placeholder="e.g. 100% shade-dried organic Moringa Oleifera for daily vitality."
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Full Description (Markdown)
              </label>
              <textarea
                rows={5}
                placeholder="Use headings, paragraphs, **bold**, *italic*, and - list items."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-black/15 p-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
              />
              <p className="text-[11px] text-muted-grey">
                Use Markdown formatting; HTML is not required.
              </p>
            </div>
          </div>

          {/* Botanical Specifications */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Apothecary & Botanical Specifications
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Botanical Ingredients
              </label>
              <textarea
                rows={3}
                placeholder="e.g. 100% Organic Shade-Dried Moringa Oleifera Leaves (Northern Nigeria)."
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                className="w-full rounded-xl border border-black/15 p-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Usage & Ritual Directions
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Mix 1 teaspoon (5g) into warm water or fresh smoothies daily."
                  value={directions}
                  onChange={(e) => setDirections(e.target.value)}
                  className="w-full rounded-xl border border-black/15 p-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Targeted Benefits
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Immune boost, sustained cellular energy, antioxidant defence."
                  value={benefits}
                  onChange={(e) => setBenefits(e.target.value)}
                  className="w-full rounded-xl border border-black/15 p-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>
            </div>
          </div>

          {/* Media */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Product Imagery
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Primary Image URL
              </label>
              <Input
                placeholder="https://images.unsplash.com/... or /images/products/..."
                value={imageUrls[0] ?? ""}
                onChange={(e) =>
                  setImageUrls((current) => {
                    const additionalImages = current.slice(1);
                    return e.target.value
                      ? [e.target.value, ...additionalImages]
                      : additionalImages;
                  })
                }
              />
              <p className="text-[11px] text-muted-grey">
                Enter a direct link or select files to optimize and upload.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="sr-only"
                disabled={isUploading || isSubmitting || imageUrls.length >= 8}
                onChange={handleImageUpload}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={isUploading || isSubmitting || imageUrls.length >= 8}
                onClick={() => imageInputRef.current?.click()}
              >
                {isUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {isUploading ? "Uploading..." : "Upload images"}
              </Button>
              <span className="text-[11px] text-muted-grey">
                {imageUrls.length}/8 images, up to 8 MB each
              </span>
              {uploadProgress && (
                <span role="status" className="text-[11px] text-forest">
                  {uploadProgress}
                </span>
              )}
            </div>

            {imageUrls.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {imageUrls.map((url, index) => (
                  <div key={`${url}-${index}`} className="space-y-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Product image ${index + 1}`}
                      className="aspect-square w-full rounded-lg border border-light-border object-cover"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] text-muted-grey">
                        {index === 0 ? "Primary" : `Image ${index + 1}`}
                      </span>
                      <div className="flex items-center gap-2">
                        {index > 0 && (
                          <button
                            type="button"
                            disabled={isUploading || isSubmitting}
                            className="text-[10px] font-semibold text-forest hover:text-forest/80 disabled:opacity-50"
                            onClick={() =>
                              setImageUrls((current) => {
                                const selected = current[index];
                                if (!selected) return current;
                                return [
                                  selected,
                                  ...current.filter((_, imageIndex) => imageIndex !== index),
                                ];
                              })
                            }
                          >
                            Set primary
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isUploading || isSubmitting}
                          className="text-[10px] font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                          onClick={() =>
                            setImageUrls((current) =>
                              current.filter((_, imageIndex) => imageIndex !== index)
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Pricing, Inventory, Publishing) */}
        <div className="space-y-6">
          {/* Pricing Card */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Pricing (NGN ₦)
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Retail Price (₦) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-muted-grey font-bold">
                  ₦
                </span>
                <Input
                  required
                  type="number"
                  min="0"
                  step="100"
                  placeholder="8500"
                  value={priceNaira}
                  onChange={(e) => setPriceNaira(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Sale Price (₦) (Optional)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-muted-grey font-bold">
                  ₦
                </span>
                <Input
                  type="number"
                  min="0"
                  step="100"
                  placeholder="7500"
                  value={salePriceNaira}
                  onChange={(e) => setSalePriceNaira(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-1.5 border-t border-light-border pt-3">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Cost Price (₦) (Internal Margin Analytics)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-muted-grey font-bold">
                  ₦
                </span>
                <Input
                  type="number"
                  min="0"
                  step="100"
                  placeholder="3500"
                  value={costPriceNaira}
                  onChange={(e) => setCostPriceNaira(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
          </div>

          {/* Inventory Card */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Inventory & Warehouse
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Initial Stock Units
              </label>
              <Input
                type="number"
                min="0"
                value={initialStock}
                onChange={(e) => setInitialStock(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-charcoal/70">
                Low-Stock Threshold Alert
              </label>
              <Input
                type="number"
                min="1"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
              />
              <p className="text-[11px] text-muted-grey">
                Triggers warning badge when stock drops below this count.
              </p>
            </div>
          </div>

          {/* Publishing & Visibility */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Visibility & Publishing
            </h2>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-forest focus:ring-forest"
              />
              <div>
                <p className="text-xs font-semibold text-charcoal">
                  Publish to Storefront
                </p>
                <p className="text-[11px] text-muted-grey">
                  Product will be immediately visible and purchasable in the shop.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer border-t border-light-border pt-3">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-forest focus:ring-forest"
              />
              <div>
                <p className="text-xs font-semibold text-charcoal">
                  Feature on Homepage
                </p>
                <p className="text-[11px] text-muted-grey">
                  Displays in the curated Best Sellers section on the home page.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
