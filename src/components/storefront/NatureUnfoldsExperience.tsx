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
  const [index, setIndex] = useState(0);
  const isProduct = index === scenes.length - 1;
  const scene = scenes[Math.min(index, 2)];
  const product = scenes[3];

  useEffect(() => {
    const root = track.current!;
    const hero = root.firstElementChild as HTMLElement;
    const clip = video.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = 0;

    // Coalesce scroll events while the previous video frame is decoding.
    const seek = () => {
      if (clip.readyState < 1 || clip.seeking || Math.abs(clip.currentTime - target) < 1 / 64) return;
      clip.currentTime = target;
    };
    const update = () => {
      frame = 0;
      const distance = root.offsetHeight - hero.offsetHeight;
      const start = parseFloat(getComputedStyle(hero).top) || 0;
      const offset = start - root.getBoundingClientRect().top;
      const progress = motion.matches
        ? stops[Number(hero.dataset.scene)]
        : clamp(offset / Math.max(distance * .94, 1));
      const time = clamp((progress - .045) / .765) * (3 - 1 / 32);
      target = Math.round(time * 32) / 32;
      seek();
      root.style.setProperty("--progress", String(progress));
      root.style.setProperty("--film", String(clamp(progress / .045)));
      root.style.setProperty("--pack", String(clamp((progress - .79) / .1)));
      if (!motion.matches) setIndex(progress >= .84 ? 3 : Math.floor(time));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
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
      clip.removeEventListener("loadedmetadata", schedule);
      clip.removeEventListener("seeked", seek);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  function move(delta: number) {
    const root = track.current!;
    const hero = root.firstElementChild as HTMLElement;
    const next = (index + delta + scenes.length) % scenes.length;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIndex(next);
      return;
    }
    const start = window.scrollY + root.getBoundingClientRect().top - parseFloat(getComputedStyle(hero).top);
    window.scrollTo({ top: start + stops[next] * .94 * (root.offsetHeight - hero.offsetHeight), behavior: "smooth" });
  }
  return (
    <section ref={track} className="kem-tea-track" aria-label="Kemcare tea ritual">
      <div className="kem-tea-hero" data-scene={index}>
        <div className="kem-tea-art">
          <Image src="/images/hero/tea-ritual.png" alt="A woman sipping warm herbal tea in the morning sun"
            fill quality={92} sizes="(max-width:860px) 100vw, 60vw" preload aria-hidden={index !== 0}/>
          <video ref={video} muted playsInline preload="auto" aria-hidden="true"
            src="/images/hero/rewind.mp4" />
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
        <a inert={isProduct} className="kem-tea-scroll" href="#collections"><ArrowDown size={16}/> Scroll to rewind</a>
      </div>
    </section>
  );
}
