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
  const bgCurveRef = useRef<HTMLDivElement>(null);
  const botanicalRevealRef = useRef<HTMLDivElement>(null);
  const heroLeftRef = useRef<HTMLDivElement>(null);
  const jarGroupRef = useRef<HTMLDivElement>(null);
  const jarImageRef = useRef<HTMLDivElement>(null);
  const jarShadowRef = useRef<HTMLDivElement>(null);
  const mossRockRef = useRef<HTMLDivElement>(null);
  const leaf1Ref = useRef<HTMLDivElement>(null);
  const leaf2Ref = useRef<HTMLDivElement>(null);
  const leaf3Ref = useRef<HTMLDivElement>(null);
  const leaf4Ref = useRef<HTMLDivElement>(null);
  const leaf5Ref = useRef<HTMLDivElement>(null);
  const sceneCRef = useRef<HTMLDivElement>(null);
  const sceneCSlotRef = useRef<HTMLDivElement>(null);
  const mobileRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // Desktop (>= 1024px): Exact reference hero + jar-drop ScrollTrigger sequence
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const stage = desktopStageRef.current;
        const jarGroup = jarGroupRef.current;
        const jarImg = jarImageRef.current;
        const sceneCSlot = sceneCSlotRef.current;
        if (!stage || !jarGroup || !jarImg || !sceneCSlot) return;

        // Initial entrance
        gsap.fromTo(
          ".hero-enter",
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: "power3.out",
          }
        );

        gsap.fromTo(
          jarGroup,
          { y: 20, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.95,
            delay: 0.1,
            ease: "power3.out",
          }
        );

        // Gentle floating motion + very subtle rotation on the suspended jar
        const jarFloat = gsap.to(jarImg, {
          y: -10,
          rotation: 1.4,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        const shadowFloat = gsap.to(jarShadowRef.current, {
          scaleX: 0.9,
          opacity: 0.45,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // Independent floating leaf movements
        const leafTweens = [
          gsap.to(leaf1Ref.current, {
            y: -12,
            x: 6,
            rotation: "+=6",
            duration: 4.1,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(leaf2Ref.current, {
            y: 10,
            x: -8,
            rotation: "-=8",
            duration: 3.7,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(leaf3Ref.current, {
            y: -9,
            x: -5,
            rotation: "+=5",
            duration: 4.6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(leaf4Ref.current, {
            y: 11,
            x: 7,
            rotation: "-=6",
            duration: 3.9,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(leaf5Ref.current, {
            y: -8,
            x: 5,
            rotation: "+=4",
            duration: 4.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
        ];

        const getSlotDelta = () => {
          const slotRect = sceneCSlot.getBoundingClientRect();
          const jarRect = jarGroup.getBoundingClientRect();
          const currentX = gsap.getProperty(jarGroup, "x") as number;
          const currentY = gsap.getProperty(jarGroup, "y") as number;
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
            scrub: 1.05,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => {
              jarFloat.pause();
              shadowFloat.pause();
            },
            onLeaveBack: () => {
              jarFloat.resume();
              shadowFloat.resume();
            },
          },
        });

        // 1. Hero headline smoothly moves upward & fades away; subtle background parallax
        tl.to(
          heroLeftRef.current,
          {
            y: -75,
            opacity: 0,
            duration: 0.3,
            ease: "power2.inOut",
          },
          0
        )
          .to(
            bgCurveRef.current,
            {
              yPercent: -6,
              scale: 1.06,
              duration: 0.5,
              ease: "none",
            },
            0
          )
          .to(
            mossRockRef.current,
            {
              y: 90,
              opacity: 0,
              duration: 0.34,
              ease: "power2.in",
            },
            0.05
          )
          .to(
            jarShadowRef.current,
            {
              opacity: 0,
              scale: 0.6,
              duration: 0.25,
              ease: "power2.in",
            },
            0.04
          )

          // 2. Botanical leaves move around the jar with subtle parallax
          .to(
            leaf1Ref.current,
            { x: -110, y: -55, rotate: -25, opacity: 0.25, duration: 0.55 },
            0.04
          )
          .to(
            leaf2Ref.current,
            { x: 95, y: -60, rotate: 22, opacity: 0.25, duration: 0.55 },
            0.04
          )
          .to(
            leaf3Ref.current,
            { x: -85, y: 65, rotate: -18, opacity: 0.2, duration: 0.55 },
            0.06
          )
          .to(
            leaf4Ref.current,
            { x: 115, y: 55, rotate: 26, opacity: 0.2, duration: 0.55 },
            0.06
          )
          .to(
            leaf5Ref.current,
            { x: -45, y: -85, opacity: 0, duration: 0.4 },
            0.05
          )

          // 3. Hero background transitions from ivory into a soft botanical-green environment
          .fromTo(
            botanicalRevealRef.current,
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
            jarGroup,
            {
              y: 48,
              scale: 1.06,
              duration: 0.26,
              ease: "power2.inOut",
            },
            0.04
          )
          .to(
            jarImg,
            {
              rotateY: -10,
              rotateX: 5,
              rotateZ: -3,
              duration: 0.28,
              ease: "power2.inOut",
            },
            0.06
          )
          .to(
            jarGroup,
            {
              x: () => getSlotDelta().x,
              y: () => getSlotDelta().y,
              scale: 0.88,
              duration: 0.45,
              ease: "power3.inOut",
            },
            0.34
          )
          .to(
            jarImg,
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
          jarFloat.kill();
          shadowFloat.kill();
          leafTweens.forEach((t) => t.kill());
        };
      }
    );

    // Mobile & Tablet (< 1024px): Clean touch-friendly layout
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

        const mobileJar = root.querySelector(".mobile-jar-float");
        const mobileLeafA = root.querySelector(".mobile-leaf-a");
        const mobileLeafB = root.querySelector(".mobile-leaf-b");
        const mobileTweens: gsap.core.Tween[] = [];

        if (mobileJar) {
          mobileTweens.push(
            gsap.to(mobileJar, {
              y: -8,
              rotation: 1.2,
              duration: 3.2,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }
        if (mobileLeafA) {
          mobileTweens.push(
            gsap.to(mobileLeafA, {
              y: -9,
              x: 5,
              rotation: "+=5",
              duration: 3.8,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }
        if (mobileLeafB) {
          mobileTweens.push(
            gsap.to(mobileLeafB, {
              y: 8,
              x: -5,
              rotation: "-=6",
              duration: 3.5,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }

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

        let isActive = true;
        const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
        document.fonts?.ready.then(() => {
          if (isActive) ScrollTrigger.refresh();
        });

        return () => {
          isActive = false;
          window.clearTimeout(refreshTimer);
          mobileTweens.forEach((t) => t.kill());
        };
      }
    );

    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!storyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStoryOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [storyOpen]);

  return (
    <>
      {/* ================================================================
          DESKTOP EXPERIENCE (>= 1024px): Exact Reference Hero Composition
      ================================================================ */}
      <section className="relative hidden lg:block w-full bg-[#F7F6F0]">
        <div
          ref={desktopStageRef}
          className="relative h-[calc(100vh-72px)] min-h-[620px] max-h-[840px] w-full overflow-hidden bg-[#F7F6F0] text-charcoal"
        >
          {/* Reference Curved Cream-to-Green Backdrop */}
          <div ref={bgCurveRef} className="absolute inset-0 z-0 will-change-transform">
            <Image
              src={BRAND_IMAGES.hero.bgCurve}
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-right"
              priority
            />
          </div>

          {/* Scene B: Soft Botanical-Green Environment Reveal */}
          <div
            ref={botanicalRevealRef}
            className="absolute inset-0 z-10 bg-gradient-to-br from-[#E7EDE2] via-sage to-[#D7E2D0]"
            style={{ clipPath: "inset(100% 0% 0% 0%)" }}
          />

          {/* Scene A: Exact 12-Column Composition */}
          <div className="relative z-20 mx-auto grid h-full max-w-[1380px] grid-cols-12 items-center gap-6 px-6 lg:px-10">
            {/* Left 6 Cols: Exact Reference Typography & CTAs */}
            <div ref={heroLeftRef} className="col-span-6 space-y-6 pb-6">
              <div className="hero-enter inline-flex items-center gap-2 rounded-full border border-forest/25 bg-sage/60 px-4 py-1.5 text-xs font-medium text-forest">
                <Leaf className="h-3.5 w-3.5 text-forest" />
                <span>Nature&apos;s Goodness. Your Wellness.</span>
              </div>

              <h1 className="hero-enter text-5xl xl:text-[64px] font-bold tracking-tight leading-[1.05] text-[#111512]">
                Discover the
                <br />
                Power of{" "}
                <span className="relative inline-block text-forest">
                  Nature
                  <svg
                    viewBox="0 0 220 14"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -bottom-2 left-0 w-full h-3 text-forest"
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

              <p className="hero-enter max-w-md text-base xl:text-[17px] leading-relaxed text-charcoal/75">
                Premium herbal solutions for a healthier,
                <br className="hidden xl:inline" /> happier and more balanced
                life.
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
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/25 bg-white/80 shadow-2xs transition-transform group-hover:scale-105">
                    <Play className="h-3.5 w-3.5 fill-charcoal text-charcoal ml-0.5" />
                  </span>
                  <span>Watch Story</span>
                </button>
              </div>
            </div>

            {/* Right 6 Cols: Suspended Jar + Floating Leaves + Moss Rock Pedestal */}
            <div className="col-span-6 relative flex h-full items-center justify-center">
              {/* Floating Botanical Leaves */}
              <div
                ref={leaf1Ref}
                aria-hidden="true"
                className="pointer-events-none absolute left-[6%] top-[14%] z-20 h-20 w-20 -rotate-12 will-change-transform"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-contain drop-shadow-md"
                />
              </div>

              <div
                ref={leaf2Ref}
                aria-hidden="true"
                className="pointer-events-none absolute right-[4%] top-[22%] z-20 h-24 w-24 rotate-[48deg] will-change-transform"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-contain drop-shadow-md"
                />
              </div>

              <div
                ref={leaf3Ref}
                aria-hidden="true"
                className="pointer-events-none absolute left-[2%] bottom-[22%] z-30 h-16 w-16 rotate-[28deg] blur-[0.5px] will-change-transform"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-contain drop-shadow-sm"
                />
              </div>

              <div
                ref={leaf4Ref}
                aria-hidden="true"
                className="pointer-events-none absolute right-[8%] bottom-[28%] z-30 h-16 w-16 -rotate-[35deg] will-change-transform"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-contain drop-shadow-md"
                />
              </div>

              <div
                ref={leaf5Ref}
                aria-hidden="true"
                className="pointer-events-none absolute -left-[8%] top-[28%] z-10 h-12 w-12 rotate-[65deg] opacity-80 blur-[1px] will-change-transform"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>

              {/* Suspended Transparent Herbal Jar */}
              <div
                ref={jarGroupRef}
                className="relative z-30 -mt-12 w-[340px] xl:w-[410px] will-change-transform"
                style={{ perspective: "1200px" }}
              >
                <div
                  ref={jarImageRef}
                  className="relative aspect-[795/912] w-full will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <Image
                    src={BRAND_IMAGES.hero.featuredVessel}
                    alt="Kemcare Natural herbal wellness glass jar with wooden lid and flowing ribbon"
                    fill
                    sizes="(max-width: 1280px) 340px, 410px"
                    className="object-contain drop-shadow-[0_28px_36px_rgba(15,43,29,0.22)]"
                    priority
                  />
                </div>

                {/* Soft Studio Shadow onto Moss Rock */}
                <div
                  ref={jarShadowRef}
                  aria-hidden="true"
                  className="mx-auto -mt-2 h-5 w-44 rounded-full bg-charcoal/35 blur-md"
                />
              </div>

              {/* Bottom Moss-Covered Natural Rock Platform */}
              <div
                ref={mossRockRef}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-1/2 z-20 w-[440px] xl:w-[520px] -translate-x-1/2 will-change-transform"
              >
                <div className="relative aspect-[1128/305] w-full">
                  <Image
                    src={BRAND_IMAGES.hero.mossRock}
                    alt=""
                    fill
                    sizes="520px"
                    className="object-contain object-bottom"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scene C: Editorial Reveal ("NATURE'S WISDOM. BACKED BY RESEARCH.") */}
          <div
            ref={sceneCRef}
            className="pointer-events-none absolute inset-0 z-20 mx-auto grid h-full max-w-[1380px] grid-cols-12 items-center gap-10 px-6 lg:px-10 opacity-0"
          >
            {/* Left 5 Cols: Target Slot for the Settled Jar */}
            <div className="col-span-5 flex items-center justify-center">
              <div
                ref={sceneCSlotRef}
                className="aspect-[795/912] w-[310px] xl:w-[360px]"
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
        <section className="relative overflow-hidden bg-[#F7F6F0] px-5 pt-10 pb-0 sm:px-8 sm:pt-14 md:py-16 text-charcoal">
          <div className="absolute inset-0 z-0">
            <Image
              src={BRAND_IMAGES.hero.bgCurve}
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-bottom md:object-right opacity-85"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#F7F6F0]/80 via-[#F7F6F0]/35 to-transparent md:bg-gradient-to-r md:from-[#F7F6F0]/90 md:via-[#F7F6F0]/45 md:to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-4xl grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-6">
            {/* Left / Top Copy */}
            <div className="md:col-span-6 space-y-5 text-center md:text-left">
              <div className="mobile-hero-enter inline-flex items-center gap-2 rounded-full border border-forest/25 bg-sage/75 px-3.5 py-1.5 text-xs font-medium text-forest">
                <Leaf className="h-3.5 w-3.5" />
                <span>Nature&apos;s Goodness. Your Wellness.</span>
              </div>

              <h1 className="mobile-hero-enter text-[38px] sm:text-5xl font-bold tracking-tight leading-[1.06] text-[#111512]">
                Discover the
                <br />
                Power of{" "}
                <span className="relative inline-block text-forest">
                  Nature
                  <svg
                    viewBox="0 0 220 14"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-0 w-full h-2.5 text-forest"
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

              <p className="mobile-hero-enter mx-auto md:mx-0 max-w-md text-sm sm:text-base leading-relaxed text-charcoal/75">
                Premium herbal solutions for a healthier, happier and more
                balanced life.
              </p>

              <div className="mobile-hero-enter flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 text-xs font-semibold text-white shadow-md shadow-forest/15"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setStoryOpen(true)}
                  className="inline-flex items-center gap-2.5 rounded-full px-2 py-2 text-xs font-semibold text-charcoal"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/25 bg-white/85 shadow-2xs">
                    <Play className="h-3.5 w-3.5 fill-charcoal ml-0.5" />
                  </span>
                  <span>Watch Story</span>
                </button>
              </div>
            </div>

            {/* Right / Bottom Jar + Leaves + Moss Rock */}
            <div className="mobile-hero-enter md:col-span-6 relative mx-auto flex w-full max-w-sm flex-col items-center pt-2 md:pt-0">
              {/* Floating Botanical Leaves */}
              <div
                aria-hidden="true"
                className="mobile-leaf-a pointer-events-none absolute left-2 top-4 z-20 h-14 w-14 sm:h-16 sm:w-16 -rotate-12"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-contain drop-shadow-md"
                />
              </div>

              <div
                aria-hidden="true"
                className="mobile-leaf-b pointer-events-none absolute right-2 top-12 z-20 h-16 w-16 sm:h-20 sm:w-20 rotate-[42deg]"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-contain drop-shadow-md"
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-4 bottom-20 z-30 h-12 w-12 rotate-[25deg] blur-[0.4px]"
              >
                <Image
                  src={BRAND_IMAGES.hero.floatingLeaf}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-contain drop-shadow-sm"
                />
              </div>

              <div className="mobile-jar-float relative z-30 aspect-[795/912] w-[240px] sm:w-[275px] md:w-[290px]">
                <Image
                  src={BRAND_IMAGES.hero.featuredVessel}
                  alt="Kemcare Natural herbal wellness glass jar"
                  fill
                  sizes="290px"
                  className="object-contain drop-shadow-[0_22px_30px_rgba(15,43,29,0.24)]"
                  priority
                />
              </div>

              {/* Studio Shadow */}
              <div
                aria-hidden="true"
                className="relative z-20 -mt-1 h-4 w-36 rounded-full bg-charcoal/30 blur-md"
              />

              {/* Moss Rock Platform */}
              <div className="relative z-20 -mt-3 aspect-[1128/305] w-full max-w-[340px] sm:max-w-[380px]">
                <Image
                  src={BRAND_IMAGES.hero.mossRock}
                  alt=""
                  fill
                  sizes="380px"
                  className="object-contain object-bottom"
                  priority
                />
              </div>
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
          role="dialog"
          aria-modal="true"
          aria-label="The Kemcare Natural Story"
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
