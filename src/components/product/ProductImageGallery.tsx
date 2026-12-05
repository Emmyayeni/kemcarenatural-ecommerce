"use client";

import { useState } from "react";
import Image from "next/image";
import { Leaf } from "lucide-react";

interface GalleryImage {
  url: string;
  altText?: string | null;
}

interface ProductImageGalleryProps {
  images: GalleryImage[];
  productName: string;
}

export function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const validImages = images.filter((img) => Boolean(img?.url));
  const activeImage = validImages[activeIndex] ?? validImages[0];

  return (
    <div className="space-y-4">
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-light-border bg-sage/30">
        {activeImage ? (
          <Image
            src={activeImage.url}
            alt={activeImage.altText || productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center transition-opacity duration-300"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-forest/40">
            <Leaf className="h-14 w-14" />
          </div>
        )}
      </div>

      {validImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {validImages.slice(0, 4).map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1} of ${productName}`}
              className={`relative aspect-square overflow-hidden rounded-xl border transition-all ${
                idx === activeIndex
                  ? "border-forest ring-2 ring-forest/20"
                  : "border-light-border opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.altText || `${productName} view ${idx + 1}`}
                fill
                sizes="120px"
                className="object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
