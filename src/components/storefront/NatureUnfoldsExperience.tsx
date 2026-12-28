"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Sprout } from "lucide-react";
import "./NatureUnfolds.css";

const scenes = [
  {
    title: "Wellness,", accent: "naturally.",
    copy: "Herbal teas, pure powders and botanical oils, crafted in Nigeria for your everyday rituals.",
    action: "Shop collection", href: "/shop",
  },
  {
    title: "Golden", accent: "moments.",
    copy: "A quiet pause in the day, a warm cup in your hands. It starts with a simple pour.",
    action: "Explore teas", href: "/shop?search=tea",
  },
  {
    title: "Hibiscus", accent: "& ginger.",
    copy: "Tart hibiscus petals meet the gentle warmth of ginger and spices in every tea bag.",
    action: "Explore teas", href: "/shop?search=tea",
  },
  {
    title: "HeartBalance", accent: "Tea.",
    copy: "Hibiscus, ginger & spices · 30 caffeine-free tea bags",
    action: "Shop HeartBalance", href: "/product/kemcare-heartbalance-tea-herbal-heart-health-support-with-organic-hibiscus-ginger-caffeine-free-30-tea-bags-100-natural-ingredients",
  },
];

const stops = [0, .405, .675, 1];
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function NatureUnfoldsExperience() {
  const track = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [enableMotion, setEnableMotion] = useState(false);
  const [index, setIndex] = useState(0);
  const isProduct = index === scenes.length - 1;
  const scene = scenes[Math.min(index, 2)];
  const product = scenes[3];

  useEffect(() => {
    const root = track.current!;
    const hero = root.firstElementChild as HTMLElement;
    const clip = video.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const surface = canvas.current!;
    const useFrames = window.matchMedia("(any-pointer: coarse), (max-width: 860px)").matches;
    const context = useFrames ? surface.getContext("2d") : null;
    const sheets: HTMLImageElement[] = [];
    let painted = -1;
    let frame = 0;
    let target = 0;

    // Coalesce scroll events while the previous video frame is decoding.
    const seek = () => {
      if (clip.readyState < 1 || clip.seeking || Math.abs(clip.currentTime - target) < 1 / 64) return;
      clip.currentTime = target;
    };
    // Six 4×4 sheets hold the original 96 frames in playback order.
    // Keep the last frame visible while the requested sheet is loading.
    const paint = (position: number) => {
      if (!context || painted === position) return;
      const sheet = sheets[Math.floor(position / 16)];
      if (!sheet?.complete || !sheet.naturalWidth) return;
      const size = sheet.naturalWidth / 4;
      const x = (position % 4) * size;
      const y = Math.floor((position % 16) / 4) * size;
      context.drawImage(sheet, x, y, size, size, 0, 0, surface.width, surface.height);
      painted = position;
    };

    const update = () => {
      frame = 0;
      const distance = root.offsetHeight - hero.offsetHeight;
      const start = parseFloat(getComputedStyle(hero).top) || 0;
      const offset = start - root.getBoundingClientRect().top;
      const manual = motion.matches && !enableMotion;
      const progress = manual
        ? stops[Number(hero.dataset.scene)]
        : clamp(offset / Math.max(distance * .94, 1));
      const time = clamp((progress - .045) / .765) * (3 - 1 / 32);
      target = Math.round(time * 32) / 32;
      if (context) paint(Math.round(time * 32));
      else seek();
      root.style.setProperty("--progress", String(progress));
      root.style.setProperty("--film", String(context && painted < 0 ? 0 : clamp(progress / .045)));
      root.style.setProperty("--pack", String(clamp((progress - .79) / .1)));
      if (!manual) setIndex(progress >= .84 ? 3 : Math.floor(time));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    if (context) {
      for (let i = 0; i < 6; i++) {
        const sheet = new window.Image();
        sheet.decoding = "async";
        sheet.onload = schedule;
        sheet.src = "/images/hero/rewind-" + i + ".webp";
        sheets.push(sheet);
      }
    } else {
      clip.src = "/images/hero/rewind.mp4";
    }
    const observer = new MutationObserver(schedule);
    observer.observe(hero, { attributes: true, attributeFilter: ["data-scene"] });
    schedule();
    clip.addEventListener("loadedmetadata", schedule);
    clip.addEventListener("seeked", seek);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const sheet of sheets) sheet.onload = null;
      clip.removeEventListener("loadedmetadata", schedule);
      clip.removeEventListener("seeked", seek);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, [enableMotion]);

  function move(delta: number) {
    const root = track.current!;
    const hero = root.firstElementChild as HTMLElement;
    const next = (index + delta + scenes.length) % scenes.length;
    if (!enableMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIndex(next);
      return;
    }
    const start = window.scrollY + root.getBoundingClientRect().top - parseFloat(getComputedStyle(hero).top);
    window.scrollTo({ top: start + stops[next] * .94 * (root.offsetHeight - hero.offsetHeight), behavior: "smooth" });
  }
  return (
    <section ref={track} className="kem-tea-track" data-enabled={enableMotion} aria-label="Kemcare tea ritual">
      <div className="kem-tea-hero" data-scene={index}>
        <div className="kem-tea-art">
          <Image src="/images/hero/tea-ritual.png" alt="A woman sipping warm herbal tea in the morning sun"
            fill quality={92} sizes="(max-width:860px) 100vw, 60vw" preload aria-hidden={index !== 0}/>
          <video ref={video} muted playsInline preload="auto" aria-hidden="true" />
          <canvas ref={canvas} width={352} height={352} aria-hidden="true" />
        </div>
        <div className="kem-tea-intro" inert={isProduct}>
          <div className="kem-tea-label"><Sprout size={21} strokeWidth={1.5}/> Nigerian herbal wellness</div>
          <div aria-live="polite" aria-atomic="true">
            <div key={scene.title} className="kem-tea-copy">
              <h1>{scene.title}<br/><em>{scene.accent}</em></h1>
              <p>{scene.copy}</p>
            </div>
          </div>
          <div className="kem-tea-actions">
            <Link href={scene.href}>{scene.action}<ArrowRight size={19}/></Link>
            <Link href="/about">Our story <ArrowUpRight size={17}/></Link>
          </div>
        </div>
        <div className="kem-reveal" inert={!isProduct}>
          <div className="kem-reveal-heading" aria-live="polite">
            <h2>{product.title} <em>{product.accent}</em></h2>
            <p>{product.copy}</p>
          </div>
          <div className="kem-reveal-photo">
            <Image src="/images/hero/heartbalance-studio.png"
              alt="Kemcare HeartBalance Tea with hibiscus, ginger and a glass of tea"
              fill quality={92} sizes="(max-width: 700px) 100vw, 85vh" loading="eager" />
          </div>
          <Link href={product.href} className="kem-button">{product.action}<ArrowRight size={18}/></Link>
        </div>
        <div className="kem-tea-controls">
          <button type="button" aria-label="Previous scene" onClick={() => move(-1)}><ArrowLeft/></button>
          <button type="button" aria-label="Next scene" onClick={() => move(1)}><ArrowRight/></button>
          <span>0{index + 1}</span>
          <div><i/></div>
          <span>04</span>
        </div>
        <button type="button" className="kem-tea-motion" aria-pressed={enableMotion}
          onClick={() => setEnableMotion(!enableMotion)}>
          {enableMotion ? "Pause scroll animation" : "Enable scroll animation"}
        </button>
        <a inert={isProduct} className="kem-tea-scroll" href="#collections"><ArrowDown size={16}/> Scroll to rewind</a>
      </div>
    </section>
  );
}
