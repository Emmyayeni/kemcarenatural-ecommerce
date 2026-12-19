import Link from "next/link";
import Image from "next/image";
import { Leaf, ShieldCheck, Heart, Sparkles, ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/ui/motion";
import {
  MaskedTextReveal,
  ExpandingVisual,
} from "@/components/motion/ScrollPrimitives";
import { BRAND_IMAGES, RESEARCH_PILLARS } from "@/config/brand-assets";

export const metadata = {
  title: "About Kemcare Natural",
  description:
    "Rooted in Nigerian botanical heritage and backed by disciplined small-batch extraction.",
};

const CORE_PILLARS = [
  {
    icon: ShieldCheck,
    title: "No Artificial Fillers",
    description:
      "We never dilute our botanicals with maltodextrin, artificial flavours, synthetic colours, or petroleum derivatives.",
  },
  {
    icon: Leaf,
    title: "Locally & Ethically Sourced",
    description:
      "We partner directly with Nigerian smallholders and cooperatives, ensuring fair compensation and regenerative practices.",
  },
  {
    icon: Sparkles,
    title: "Fresh Small-Batch Milling",
    description:
      "Our botanical powders and teas are harvested and processed in small quantities to maintain maximum phytonutrient integrity.",
  },
  {
    icon: Heart,
    title: "Holistic Lifestyle First",
    description:
      "We educate and empower through The Kemcare Journal, helping you build sustainable everyday rituals that restore balance.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-ivory overflow-x-clip">
      {/* 1. Editorial Hero */}
      <section className="relative bg-gradient-to-b from-white via-ivory to-sage/40 border-b border-light-border">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24 text-center space-y-6">
          <FadeIn className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-sage/80 px-4 py-1.5 text-xs font-medium text-forest">
            <Leaf className="h-3.5 w-3.5 text-forest" />
            <span>Our Story &amp; Approach</span>
          </FadeIn>

          <FadeIn delay={0.06}>
            <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-semibold tracking-tight text-charcoal font-heading leading-[1.04]">
              Rooted in Nature.
              <br />
              Made with{" "}
              <span className="font-serif italic font-normal text-forest">
                Intention.
              </span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.12}>
            <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-muted-grey">
              Kemcare Natural was born out of a desire to reconnect modern
              daily life with honest, unadulterated Nigerian botanical wellness
              rituals.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* 2. Expanding Botanical Visual & Philosophy */}
      <section className="bg-white py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <MaskedTextReveal className="lg:col-span-6 space-y-3">
              <div className="overflow-hidden">
                <span className="reveal-line block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                  The Kemcare Philosophy
                </span>
              </div>
              <div className="overflow-hidden">
                <h2 className="reveal-line text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-charcoal font-heading leading-tight">
                  Purity Over{" "}
                  <span className="font-serif italic font-normal text-forest">
                    Shortcuts.
                  </span>
                </h2>
              </div>
            </MaskedTextReveal>

            <div className="lg:col-span-6 space-y-4 text-sm sm:text-base leading-relaxed text-muted-grey">
              <p>
                We believe wellness shouldn&apos;t be intimidating, artificial,
                or obscured behind synthetic claims. True vitality thrives on
                purity, consistency, and honoring the therapeutic gifts of
                African soil.
              </p>
              <p>
                From shade-dried Moringa leaves in Northern Nigeria to raw,
                cold-pressed oils and restorative shea balms, every ingredient
                is selected for batch freshness and traceable origin.
              </p>
            </div>
          </div>

          <ExpandingVisual>
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden rounded-3xl border border-light-border bg-sage shadow-sm">
              <Image
                src={BRAND_IMAGES.ingredients.botanicalExtraction}
                alt="Kemcare Natural botanical extraction and research"
                fill
                sizes="100vw"
                className="object-cover object-center"
                priority
              />
            </div>
          </ExpandingVisual>
        </div>
      </section>

      {/* 3. Research & Extraction Standards */}
      <section className="bg-ivory py-14 sm:py-20 border-t border-light-border/60">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 space-y-10">
          <MaskedTextReveal className="max-w-xl space-y-2.5">
            <div className="overflow-hidden">
              <span className="reveal-line block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                Research &amp; Innovation
              </span>
            </div>
            <div className="overflow-hidden">
              <h2 className="reveal-line text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal font-heading">
                How We Preserve Living Potency
              </h2>
            </div>
          </MaskedTextReveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {RESEARCH_PILLARS.map((pillar, idx) => (
              <FadeIn key={pillar.number} delay={idx * 0.08}>
                <div className="h-full rounded-2xl border border-light-border bg-white p-7 space-y-3 shadow-2xs">
                  <span className="font-mono text-xs font-bold text-gold">
                    {pillar.number}
                  </span>
                  <h3 className="text-lg font-semibold text-charcoal font-heading">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-grey">
                    {pillar.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Four Core Commitments */}
      <section className="bg-white py-14 sm:py-20 lg:py-24 border-t border-light-border/60">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="max-w-xl space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
              Our Standards
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal font-heading">
              What Guides Every Batch
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {CORE_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn key={item.title} delay={idx * 0.06}>
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-light-border bg-ivory/60 p-7 sm:p-8 space-y-4 transition-all duration-300 hover:border-forest/25 hover:bg-white hover:shadow-sm">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage text-forest">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold font-heading text-charcoal">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-grey leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Closing CTA */}
      <section className="bg-ivory py-12 sm:py-16 border-t border-light-border/60">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <FadeIn className="rounded-3xl bg-forest px-6 py-12 sm:px-14 sm:py-16 text-center text-white space-y-6 shadow-md">
            <h2 className="text-2xl sm:text-4xl font-semibold font-heading tracking-tight">
              Begin Your Botanical Ritual
            </h2>
            <p className="mx-auto max-w-lg text-sm text-white/80 leading-relaxed">
              Explore our small-batch herbal teas, pure powders, and
              cold-pressed oils crafted for everyday balance.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-semibold text-forest transition-colors hover:bg-sage"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/journal"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                <span>Read The Journal</span>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
