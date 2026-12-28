"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Leaf, ZoomIn, X, ChevronLeft, ChevronRight } from "lucide-react";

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
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const validImages = images.filter((img) => Boolean(img?.url));
  const activeImage = validImages[activeIndex] ?? validImages[0];
  const hasMultiple = validImages.length > 1;

  useEffect(() => {
    if (!lightboxOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft" && hasMultiple) {
        setActiveIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
      }
      if (e.key === "ArrowRight" && hasMultiple) {
        setActiveIndex((prev) => (prev + 1) % validImages.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, hasMultiple, validImages.length]);

  const showPrev = () => {
    setActiveIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
  };

  const showNext = () => {
    setActiveIndex((prev) => (prev + 1) % validImages.length);
  };

  return (
    <div className="kem-gallery space-y-3">
      <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-light-border/50 bg-white shadow-2xs">
        {activeImage ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Zoom image of ${productName}`}
            className="relative block h-full w-full cursor-zoom-in"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.altText || productName}
              fill
              quality={92}
              preload
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-contain object-center"
            />
            <span className="pointer-events-none absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-sm backdrop-blur-xs transition-all sm:opacity-0 sm:group-hover:opacity-100">
              <ZoomIn className="h-4 w-4" />
            </span>
          </button>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sage/40 text-forest/35">
            <Leaf className="h-14 w-14" />
          </div>
        )}
      </div>

      {hasMultiple && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5 sm:gap-3">
          {validImages.map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1} of ${productName}`}
              aria-pressed={idx === activeIndex}
              className={`relative aspect-square overflow-hidden rounded-xl border bg-white transition-all ${
                idx === activeIndex
                  ? "border-forest ring-2 ring-forest/25"
                  : "border-light-border/60 opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.altText || `${productName} view ${idx + 1}`}
                fill
                sizes="(max-width:640px) 23vw, 145px"
                className="object-contain object-center"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-size image of ${productName}`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/90 p-4 backdrop-blur-xs sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-charcoal shadow-md transition-transform hover:scale-105"
          >
            <X className="h-5 w-5" />
          </button>

          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Previous image"
              className="absolute left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-charcoal shadow-md transition-transform hover:scale-105 sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <div
            className="relative h-[80vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeImage.url}
              alt={activeImage.altText || productName}
              fill
              quality={92}
              sizes="(max-width:960px) 96vw, 900px"
              className="object-contain p-2 sm:p-4"
            />
          </div>

          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
              className="absolute right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-charcoal shadow-md transition-transform hover:scale-105 sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          {hasMultiple && (
            <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-charcoal/75 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
              {activeIndex + 1} / {validImages.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
