import Image from "next/image";
import { Leaf, ShieldCheck, Heart, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="mx-auto relative h-20 w-20 overflow-hidden rounded-full border-2 border-forest/20 bg-white shadow-sm p-0.5">
          <Image
            src="/images/logo-badge.jpg"
            alt="Kemcare Natural Badge"
            width={80}
            height={80}
            className="h-full w-full object-cover rounded-full"
            priority
          />
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-forest block">
          Our Story & Approach
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-charcoal sm:text-5xl font-heading">
          Rooted in Nature. Made with Intention.
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-charcoal/75 max-w-2xl mx-auto">
          Kemcare Natural was born out of a desire to reconnect modern Nigerian
          daily life with honest, unadulterated botanical wellness rituals.
        </p>
      </div>

      {/* Narrative Section */}
      <div className="mt-16 space-y-10 text-charcoal/80 leading-relaxed text-base">
        <div className="rounded-2xl bg-sage/40 border border-black/5 p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-deep-green font-heading mb-4">
            The Kemcare Philosophy
          </h2>
          <p>
            We believe wellness shouldn&apos;t be intimidating, artificial, or
            obscured behind synthetic claims. True vitality thrives on purity,
            consistency, and honoring the therapeutic gifts of African soil.
          </p>
          <p className="mt-4">
            From wild shade-dried Moringa leaves in Northern Nigeria to raw,
            cold-pressed virgin oils and restorative shea salves, every single
            ingredient in our collection is selected with deep care, batch
            freshness, and integrity.
          </p>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-6">
          <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-sage text-forest flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold font-heading text-charcoal">
              No Artificial Fillers
            </h3>
            <p className="text-sm text-charcoal/70 leading-relaxed">
              We never dilute our botanicals with maltodextrin, artificial
              flavours, synthetic colours, or petroleum derivatives.
            </p>
          </div>

          <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-sage text-forest flex items-center justify-center">
              <Leaf className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold font-heading text-charcoal">
              Locally & Ethically Sourced
            </h3>
            <p className="text-sm text-charcoal/70 leading-relaxed">
              We partner directly with organic Nigerian smallholders and
              cooperatives, ensuring fair compensation and regenerative
              practices.
            </p>
          </div>

          <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-sage text-forest flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold font-heading text-charcoal">
              Fresh Small-Batch Milling
            </h3>
            <p className="text-sm text-charcoal/70 leading-relaxed">
              Our botanical powders and teas are harvested and processed in small
              quantities to maintain maximum phytonutrient resonance.
            </p>
          </div>

          <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-sage text-forest flex items-center justify-center">
              <Heart className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold font-heading text-charcoal">
              Holistic Lifestyle First
            </h3>
            <p className="text-sm text-charcoal/70 leading-relaxed">
              We educate and empower through our Journal, helping you build
              sustainable everyday rituals that restore natural equilibrium.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
