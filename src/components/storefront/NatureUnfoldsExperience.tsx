"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Leaf, Play, X } from "lucide-react";
import { BRAND_IMAGES, RESEARCH_PILLARS } from "@/config/brand-assets";

gsap.registerPlugin(ScrollTrigger);

export function NatureUnfoldsExperience() {
  const [storyOpen, setStoryOpen] = useState(false);

  const desktopStageRef = useRef<HTMLDivElement>(null);
  const heroLeftRef = useRef<HTMLDivElement>(null);
  const heroCurveRef = useRef<HTMLDivElement>(null);
  const jarStageRef = useRef<HTMLDivElement>(null);
  const jarCardRef = useRef<HTMLDivElement>(null);
  const leafTopRef = useRef<HTMLDivElement>(null);
  const leafBottomRef = useRef<HTMLDivElement>(null);
  const botanicalBgRef = useRef<HTMLDivElement>(null);
  const sceneCRef = useRef<HTMLDivElement>(null);
  const sceneCSlotRef = useRef<HTMLDivElement>(null);
  const mobileRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // Desktop (>= 1024px): Signature Jar-Drop ScrollTrigger Transition
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const stage = desktopStageRef.current;
        const jar = jarStageRef.current;
        const jarCard = jarCardRef.current;
        const sceneCSlot = sceneCSlotRef.current;
        if (!stage || !jar || !jarCard || !sceneCSlot) return;

        // Initial above-the-fold entrance
        gsap.fromTo(
          ".hero-enter",
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: "power3.out",
          }
        );

        gsap.fromTo(
          jar,
          { y: 24, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.0,
            delay: 0.12,
            ease: "power3.out",
          }
        );

        // Gentle ambient float on the suspended jar before scrolling
        const floatTween = gsap.to(jarCard, {
          y: -8,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        const getSlotDelta = () => {
          const slotRect = sceneCSlot.getBoundingClientRect();
          const jarRect = jar.getBoundingClientRect();
          const currentX = gsap.getProperty(jar, "x") as number;
          const currentY = gsap.getProperty(jar, "y") as number;
          const baseCenterX = jarRect.left - currentX + jarRect.width / 2;
          const baseCenterY = jarRect.top - currentY + jarRect.height / 2;
          return {
            x: slotRect.left + slotRect.width / 2 - baseCenterX,
            y: slotRect.top + slotRect.height / 2 - baseCenterY,
          };
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top 72px",
            end: "+=165%",
            pin: true,
            pinSpacing: true,
            refreshPriority: 2,
            scrub: 1.1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => floatTween.pause(),
            onLeaveBack: () => floatTween.resume(),
          },
        });

        // 1. Hero headline smoothly moves upward & fades away; organic green curve expands
        tl.to(
          heroLeftRef.current,
          {
            y: -70,
            opacity: 0,
            duration: 0.3,
            ease: "power2.inOut",
          },
          0
        )
          .to(
            heroCurveRef.current,
            {
              scale: 1.15,
              opacity: 0.3,
              duration: 0.35,
              ease: "none",
            },
            0
          )

          // 2. Botanical leaves move around the jar with subtle parallax
          .to(
            leafTopRef.current,
            {
              x: -90,
              y: -40,
              rotate: -18,
              opacity: 0.35,
              duration: 0.55,
              ease: "power1.inOut",
            },
            0.05
          )
          .to(
            leafBottomRef.current,
            {
              x: 70,
              y: 35,
              rotate: 16,
              opacity: 0.25,
              duration: 0.55,
              ease: "power1.inOut",
            },
            0.05
          )

          // 3. Background transitions from warm ivory into soft botanical-green environment via clip-path
          .fromTo(
            botanicalBgRef.current,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.48,
              ease: "power2.inOut",
            },
            0.16
          )

          // 4. Jar drops gently from its floating position, rotates slightly in 3D while scaling, then settles in Scene C
          .to(
            jar,
            {
              y: 44,
              scale: 1.07,
              duration: 0.26,
              ease: "power2.inOut",
            },
            0.06
          )
          .to(
            jarCard,
            {
              rotateY: -10,
              rotateX: 5,
              rotateZ: -2,
              duration: 0.28,
              ease: "power2.inOut",
            },
            0.08
          )
          .to(
            jar,
            {
              x: () => getSlotDelta().x,
              y: () => getSlotDelta().y,
              scale: 0.9,
              duration: 0.45,
              ease: "power3.inOut",
            },
            0.34
          )
          .to(
            jarCard,
            {
              rotateY: 0,
              rotateX: 0,
              rotateZ: 0,
              duration: 0.42,
              ease: "power3.out",
            },
            0.38
          )

          // 5. Reveal Scene C ("NATURE'S WISDOM. BACKED BY RESEARCH.") through smooth masking transition
          .fromTo(
            sceneCRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.14, ease: "none" },
            0.5
          )
          .fromTo(
            ".scene-c-line",
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.34,
              ease: "power3.out",
            },
            0.55
          )
          .fromTo(
            ".scene-c-pillar",
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.06,
              duration: 0.3,
              ease: "power3.out",
            },
            0.66
          );

        const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
        if (document.fonts?.ready) {
          document.fonts.ready.then(() => ScrollTrigger.refresh());
        }

        return () => {
          clearTimeout(refreshTimer);
          floatTween.kill();
        };
      }
    );

    // Mobile & Tablet (< 1024px): Graceful, natural touch scroll
    mm.add(
      "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      () => {
        const root = mobileRootRef.current;
        if (!root) return;

        gsap.fromTo(
          root.querySelectorAll(".mobile-hero-enter"),
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
          }
        );

        gsap.fromTo(
          root.querySelectorAll(".mobile-research-enter"),
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: {
              trigger: root.querySelector(".mobile-research-section"),
              start: "top 82%",
              once: true,
            },
          }
        );
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <>
      {/* ================================================================
          DESKTOP EXPERIENCE (>= 1024px): Reference-Inspired Apple Hero
      ================================================================ */}
      <section className="relative hidden lg:block w-full bg-ivory">
        <div
          ref={desktopStageRef}
          className="relative h-[calc(100vh-72px)] min-h-[620px] max-h-[840px] w-full overflow-hidden bg-gradient-to-br from-white via-ivory to-[#F1F3EA] text-charcoal"
        >
          {/* Sweeping Soft Botanical-Green Organic Curve on Right */}
          <div
            ref={heroCurveRef}
            aria-hidden="true"
            className="pointer-events-none absolute -right-[10%] -top-[12%] z-0 h-[125%] w-[58%] rounded-l-[420px] bg-gradient-to-br from-[#DDE6D5] via-[#C8D8BE] to-[#A6BE98]/60"
          />

          {/* Scene B: Soft Botanical-Green Environment Reveal */}
          <div
            ref={botanicalBgRef}
            className="absolute inset-0 z-10 bg-gradient-to-br from-[#EAEFE5] via-sage to-[#DDE6D6]"
            style={{ clipPath: "inset(100% 0% 0% 0%)" }}
          />

          {/* Scene A: 12-Column Editorial Hero */}
          <div className="relative z-20 mx-auto grid h-full max-w-7xl grid-cols-12 items-center gap-8 px-8">
            {/* Left 6 Cols: Headline & CTAs */}
            <div ref={heroLeftRef} className="col-span-6 space-y-6">
              <div className="hero-enter inline-flex items-center gap-2 rounded-full border border-forest/20 bg-sage/75 px-4 py-1.5 text-xs font-medium text-forest">
                <Leaf className="h-3.5 w-3.5 text-forest" />
                <span>Nature&apos;s Goodness. Your Wellness.</span>
              </div>

              <h1 className="hero-enter text-5xl xl:text-[64px] font-bold tracking-tight leading-[1.06] text-charcoal">
                Discover the
                <br />
                Power of{" "}
                <span className="relative inline-block text-forest">
                  Nature
                  <svg
                    viewBox="0 0 220 14"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-0 w-full h-3 text-forest"
                  >
                    <path
                      d="M3 10.5C65 3.5 145 2.5 217 8.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="hero-enter max-w-md text-base xl:text-[17px] leading-relaxed text-muted-grey">
                Premium herbal solutions for a healthier, happier and more
                balanced life.
              </p>

              <div className="hero-enter flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2.5 rounded-full bg-forest px-7 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-forest/15 transition-all duration-200 hover:bg-deep-forest hover:shadow-lg"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setStoryOpen(true)}
                  className="group inline-flex items-center gap-3 rounded-full px-2 py-2 text-xs sm:text-sm font-medium text-charcoal transition-colors hover:text-forest"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/20 bg-white shadow-2xs transition-transform group-hover:scale-105">
                    <Play className="h-3.5 w-3.5 fill-charcoal text-charcoal ml-0.5" />
                  </span>
                  <span>Watch Story</span>
                </button>
              </div>
            </div>

            {/* Right 6 Cols: Suspended Herbal Jar + Botanical Parallax Leaves */}
            <div className="col-span-6 relative flex h-full items-center justify-center">
              {/* Parallax Botanical Leaf Top-Left */}
              <div
                ref={leafTopRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-14 z-20 h-20 w-20 text-forest/35"
              >
                <svg viewBox="0 0 100 100" className="h-full w-full fill-current">
                  <path d="M85 15 C50 18, 22 45, 18 82 C52 78, 80 50, 85 15 Z" />
                </svg>
              </div>

              {/* Parallax Botanical Leaf Bottom-Right */}
              <div
                ref={leafBottomRef}
                aria-hidden="true"
                className="pointer-events-none absolute right-2 bottom-16 z-20 h-24 w-24 text-forest/25"
              >
                <svg viewBox="0 0 100 100" className="h-full w-full fill-current">
                  <path d="M15 20 C50 15, 80 42, 85 82 C48 82, 20 55, 15 20 Z" />
                </svg>
              </div>

              <div
                ref={jarStageRef}
                className="relative z-30 w-[340px] xl:w-[410px] will-change-transform"
                style={{ perspective: "1200px" }}
              >
                <div
                  ref={jarCardRef}
                  className="relative aspect-[4/4.3] w-full overflow-hidden rounded-3xl border border-white/50 bg-white shadow-2xl shadow-charcoal/15 will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <Image
                    src={BRAND_IMAGES.hero.featuredVessel}
                    alt="Suspended herbal apothecary jar surrounded by botanical leaves"
                    fill
                    sizes="(max-width: 1280px) 340px, 410px"
                    className="object-cover object-center"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scene C: Editorial Reveal ("NATURE'S WISDOM. BACKED BY RESEARCH.") */}
          <div
            ref={sceneCRef}
            className="pointer-events-none absolute inset-0 z-20 mx-auto grid h-full max-w-7xl grid-cols-12 items-center gap-10 px-8 opacity-0"
          >
            {/* Left 5 Cols: Settled Jar Slot */}
            <div className="col-span-5 flex items-center justify-center">
              <div
                ref={sceneCSlotRef}
                className="aspect-[4/4.3] w-[320px] xl:w-[370px]"
                aria-hidden="true"
              />
            </div>

            {/* Right 7 Cols: Editorial Research Reveal */}
            <div className="col-span-7 space-y-6 pl-4">
              <div className="overflow-hidden">
                <div className="scene-c-line flex items-center gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
                    Research &amp; Innovation
                  </span>
                  <span className="h-[1px] w-12 bg-forest/40" />
                </div>
              </div>

              <div className="overflow-hidden">
                <h2 className="scene-c-line text-4xl xl:text-5xl font-semibold tracking-tight text-charcoal leading-[1.08]">
                  NATURE&apos;S WISDOM.
                  <br />
                  <span className="font-serif italic font-normal text-forest">
                    BACKED BY RESEARCH.
                  </span>
                </h2>
              </div>

              <div className="overflow-hidden">
                <p className="scene-c-line max-w-xl text-base leading-relaxed text-charcoal/75">
                  We bridge generations of West African herbal stewardship with
                  modern extraction discipline—delivering unrefined botanicals
                  whose bio-active integrity you can trust.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-6 border-t border-forest/15 pt-6">
                {RESEARCH_PILLARS.map((pillar) => (
                  <div key={pillar.number} className="scene-c-pillar space-y-1.5">
                    <span className="font-mono text-[11px] font-bold text-forest">
                      {pillar.number}
                    </span>
                    <h3 className="text-xs font-bold text-charcoal">
                      {pillar.title}
                    </h3>
                    <p className="text-[11px] leading-relaxed text-charcoal/70">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="scene-c-pillar pointer-events-auto pt-1">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-deep-forest"
                >
                  <span>About Kemcare Natural</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          MOBILE & TABLET EXPERIENCE (< 1024px)
      ================================================================ */}
      <div ref={mobileRootRef} className="lg:hidden">
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-ivory to-[#E8EFE3] px-5 py-12 sm:px-8 sm:py-16 text-charcoal">
          <div className="mx-auto max-w-2xl space-y-8">
            <div className="space-y-4">
              <div className="mobile-hero-enter inline-flex items-center gap-2 rounded-full border border-forest/20 bg-sage/80 px-3.5 py-1.5 text-xs font-medium text-forest">
                <Leaf className="h-3.5 w-3.5" />
                <span>Nature&apos;s Goodness. Your Wellness.</span>
              </div>

              <h1 className="mobile-hero-enter text-4xl sm:text-5xl font-bold tracking-tight leading-[1.06]">
                Discover the Power of{" "}
                <span className="text-forest">Nature</span>
              </h1>

              <p className="mobile-hero-enter text-sm sm:text-base leading-relaxed text-muted-grey">
                Premium herbal solutions for a healthier, happier and more
                balanced life.
              </p>

              <div className="mobile-hero-enter flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 text-xs font-semibold text-white shadow-md"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setStoryOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-charcoal/20 bg-white px-5 py-3.5 text-xs font-semibold text-charcoal"
                >
                  <Play className="h-3.5 w-3.5 fill-charcoal" />
                  <span>Watch Story</span>
                </button>
              </div>
            </div>

            <div className="mobile-hero-enter relative aspect-[4/4.3] w-full max-w-md mx-auto overflow-hidden rounded-3xl border border-white/60 bg-white shadow-xl">
              <Image
                src={BRAND_IMAGES.hero.featuredVessel}
                alt="Suspended herbal apothecary jar"
                fill
                sizes="(max-width: 640px) 92vw, 448px"
                className="object-cover object-center"
                priority
              />
            </div>
          </div>
        </section>

        <section className="mobile-research-section bg-sage/60 px-5 py-14 sm:px-8 sm:py-20 border-t border-light-border">
          <div className="mx-auto max-w-2xl space-y-6">
            <div className="space-y-3">
              <span className="mobile-research-enter block text-[11px] font-semibold uppercase tracking-[0.16em] text-forest">
                Research &amp; Innovation
              </span>
              <h2 className="mobile-research-enter text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal leading-tight">
                NATURE&apos;S WISDOM.{" "}
                <span className="font-serif italic font-normal text-forest">
                  BACKED BY RESEARCH.
                </span>
              </h2>
              <p className="mobile-research-enter text-sm sm:text-base leading-relaxed text-charcoal/75">
                We bridge generations of West African herbal stewardship with
                modern extraction discipline—delivering unrefined botanicals
                whose bio-active integrity you can trust.
              </p>
            </div>

            <div className="mobile-research-enter grid grid-cols-1 gap-4 sm:grid-cols-3">
              {RESEARCH_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="rounded-2xl border border-light-border bg-white p-5 space-y-1.5"
                >
                  <span className="font-mono text-[11px] font-bold text-forest">
                    {pillar.number}
                  </span>
                  <h3 className="text-sm font-semibold text-charcoal">
                    {pillar.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-grey">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Watch Story Modal */}
      {storyOpen && (
        <div
          onClick={() => setStoryOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-7 sm:p-9 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-light-border pb-4">
              <div className="flex items-center gap-2.5">
                <Leaf className="h-4 w-4 text-forest" />
                <h3 className="text-lg font-bold text-charcoal font-heading">
                  The Kemcare Natural Story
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
                restorative remedies.
              </p>
              <p>
                Every formulation is shade-dried or cold-pressed in small batches
                to preserve delicate phytonutrients—with zero synthetic fillers
                or harsh preservatives.
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <Link
                href="/about"
                onClick={() => setStoryOpen(false)}
                className="rounded-full border border-light-border px-5 py-2.5 text-xs font-semibold text-charcoal hover:bg-sage/60 transition-colors"
              >
                About Us
              </Link>
              <Link
                href="/shop"
                onClick={() => setStoryOpen(false)}
                className="rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white hover:bg-deep-forest transition-colors"
              >
                Explore Products
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
