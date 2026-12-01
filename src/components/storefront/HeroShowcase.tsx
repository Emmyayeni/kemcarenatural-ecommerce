"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Leaf, Play, X } from "lucide-react";

const HERO_SLIDES = [
  {
    id: "01",
    label: "Herbal Infusions",
    image:
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1400&q=85",
    alt: "Steaming herbal tea infusion with fresh botanical leaves",
  },
  {
    id: "02",
    label: "Single-Origin Moringa",
    image:
      "/images/moringa-powder.jpg",
    alt: "Shade-dried Nigerian botanical powders and mortar",
  },
  {
    id: "03",
    label: "Cold-Pressed Oils",
    image:
      "/images/neem-oil.jpg",
    alt: "Cold-pressed pure natural wellness oils",
  },
];

export function HeroShowcase() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [storyOpen, setStoryOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden bg-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:py-28">
          {/* Left Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="z-10 max-w-xl space-y-7 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-gold/30 bg-white/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest shadow-2xs backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              <span>Pure Nigerian Botanicals</span>
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-charcoal sm:text-6xl lg:text-[68px] leading-[1.03]">
              Wellness,
              <br />
              Naturally{" "}
              <span className="font-serif italic font-normal text-forest">
                Elevated.
              </span>
            </h1>

            <p className="max-w-md text-base sm:text-lg leading-relaxed text-muted-grey">
              Thoughtfully harvested herbal infusions, cold-pressed oils, and
              restorative remedies crafted for your daily ritual.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 rounded-full bg-forest px-7 py-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-deep-forest hover:shadow-md active:scale-[0.98]"
              >
                <span>Explore Formulations</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => setStoryOpen(true)}
                className="group inline-flex items-center gap-3 rounded-full px-2 py-2 text-xs sm:text-sm font-medium text-charcoal transition-colors hover:text-forest"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-light-border bg-white shadow-2xs transition-transform duration-200 group-hover:scale-105 group-hover:border-forest/30">
                  <Play className="h-3.5 w-3.5 fill-forest text-forest ml-0.5" />
                </span>
                <span>Our Philosophy</span>
              </button>
            </div>
          </motion.div>

          {/* Right Botanical Photography Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[5/4] w-full overflow-hidden rounded-3xl lg:rounded-tl-[160px] lg:rounded-bl-[72px] lg:rounded-tr-3xl lg:rounded-br-3xl bg-sage border border-light-border shadow-md shadow-charcoal/5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={HERO_SLIDES[activeSlide].id}
                  initial={{ opacity: 0.2, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={HERO_SLIDES[activeSlide].image}
                    alt={HERO_SLIDES[activeSlide].alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/20 via-transparent to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Subtle Slide Caption */}
              <div className="absolute bottom-4 left-5 z-10 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-medium text-charcoal backdrop-blur-md shadow-2xs">
                {HERO_SLIDES[activeSlide].label}
              </div>
            </div>

            {/* Pagination Indicator: 01 02 03 */}
            <div className="mt-5 flex items-center justify-end gap-6 pr-2 text-xs font-medium">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`View slide ${slide.id}: ${slide.label}`}
                  className={`relative pb-1.5 transition-colors ${
                    activeSlide === idx
                      ? "font-semibold text-forest"
                      : "text-charcoal/35 hover:text-charcoal/75"
                  }`}
                >
                  {slide.id}
                  {activeSlide === idx && (
                    <motion.span
                      layoutId="hero-slide-indicator"
                      className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-gold"
                    />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Story Modal */}
      <AnimatePresence>
        {storyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="w-full max-w-lg rounded-3xl bg-white p-7 sm:p-9 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-light-border pb-4">
                <div className="flex items-center gap-2.5">
                  <Leaf className="h-4 w-4 text-forest" />
                  <h3 className="text-lg font-bold text-charcoal font-heading">
                    The Kemcare Natural Philosophy
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStoryOpen(false)}
                  aria-label="Close modal"
                  className="rounded-full p-1.5 text-muted-grey hover:bg-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-charcoal/80">
                <p>
                  Rooted in Nigerian botanical heritage, Kemcare Natural crafts
                  pure herbal teas, single-origin powders, cold-pressed oils, and
                  restorative body balms.
                </p>
                <p>
                  Every formulation is shade-dried or cold-pressed in small batches
                  to preserve delicate phytonutrients—with zero synthetic fillers,
                  artificial fragrances, or harsh preservatives.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <Link
                  href="/about"
                  onClick={() => setStoryOpen(false)}
                  className="rounded-full border border-light-border px-5 py-2.5 text-xs font-semibold text-charcoal hover:bg-sage/60 transition-colors"
                >
                  Read Our Story
                </Link>
                <Link
                  href="/shop"
                  onClick={() => setStoryOpen(false)}
                  className="rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white hover:bg-deep-forest transition-colors"
                >
                  Explore Shop
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
