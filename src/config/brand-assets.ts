/**
 * Centralised Asset & Placeholder Content Registry for Kemcare Natural.
 *
 * All temporary imagery, editorial copy, and sample product/journal records
 * live here so real photography and database records can be swapped in without
 * touching any animation or layout components.
 */

export const BRAND_IMAGES = {
  logo: "/images/logo-badge-christmas.jpg",
  hero: {
    canopyBackdrop: "/images/hero/forest-canopy.jpg",
    bgCurve: "/images/hero/hero-bg-curve.jpg",
    featuredVessel: "/images/hero/hero-jar.png",
    mossRock: "/images/hero/hero-moss-rock.png",
    floatingLeaf: "/images/hero/hero-leaf.png",
  },
  ingredients: {
    botanicalExtraction: "/images/ingredients/botanical-extraction.jpg",
    moringaLeaves: "/images/botanicals/moringa-leaves.jpg",
    cupTea: "/images/products/cup-tea.jpg",
    ginger: "/images/ingredients/ginger.jpg",
    hibiscus: "/images/ingredients/hibiscus.jpg",
    turmeric: "/images/ingredients/turmeric.jpg",
  },
  products: {
    moringaPowder: "/images/products/moringa-powder.jpg",
    herbalTea:
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1000&q=85",
    neemOil: "/images/products/neem-oil.jpg",
    sheaBalm: "/images/products/shea-balm.jpg",
  },
} as const;

export interface PlaceholderProduct {
  id: string;
  name: string;
  slug: string;
  basePrice: number; // Kobo
  salePrice: number | null;
  imageUrl: string;
  stock: number;
  category: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  ingredients: string;
  directions: string;
  warnings?: string;
  isTemporaryMock?: boolean;
}

export const PLACEHOLDER_PRODUCTS: PlaceholderProduct[] = [
  {
    id: "prod-1",
    name: "Pure Moringa Leaf Powder",
    slug: "kemcare-pure-moringa-leaf-powder",
    basePrice: 850000,
    salePrice: 750000,
    imageUrl: BRAND_IMAGES.products.moringaPowder,
    stock: 45,
    category: "Herbal Extracts",
    categorySlug: "herbal-extracts",
    shortDescription:
      "100% organic, shade-dried Nigerian Moringa oleifera powder rich in antioxidants and vital minerals.",
    description:
      "Our Moringa Oleifera is ethically harvested from certified organic farms in Northern Nigeria. Gently shade-dried at low temperatures to preserve chlorophyll, plant-available iron, and natural antioxidants.",
    ingredients:
      "100% Certified Organic Shade-Dried Moringa Oleifera Leaf Powder.",
    directions:
      "Mix 1 teaspoon daily into warm water, morning smoothies, juices, or porridge.",
    warnings:
      "Store in a cool dry place away from direct sunlight. Reseal pouch tightly.",
    isTemporaryMock: true,
  },
  {
    id: "prod-2",
    name: "Vitality Herbal Tea Infusion",
    slug: "vitality-herbal-tea-infusion",
    basePrice: 650000,
    salePrice: null,
    imageUrl: BRAND_IMAGES.products.herbalTea,
    stock: 60,
    category: "Natural Teas",
    categorySlug: "natural-teas",
    shortDescription:
      "A soothing caffeine-free blend of Nigerian hibiscus, ginger root, and lemongrass for daily balance.",
    description:
      "Hand-blended in small batches from sun-cured hibiscus calyces, warm ginger rhizomes, and aromatic lemongrass. Designed to support gentle digestion, calm focus, and evening restoration.",
    ingredients:
      "Organic Hibiscus Sabdariffa, Dried Ginger Root, Whole Lemongrass Leaf.",
    directions:
      "Steep 1–2 teaspoons in 250ml freshly boiled water for 5–7 minutes. Enjoy warm or over ice.",
    warnings:
      "Keep sealed in an airtight container away from moisture.",
    isTemporaryMock: true,
  },
  {
    id: "prod-3",
    name: "Cold-Pressed Botanical Oil",
    slug: "organic-cold-pressed-neem-oil",
    basePrice: 520000,
    salePrice: null,
    imageUrl: BRAND_IMAGES.products.neemOil,
    stock: 35,
    category: "Botanical Oils",
    categorySlug: "botanical-oils",
    shortDescription:
      "Unrefined, virgin cold-pressed Nigerian neem seed oil for clarifying scalp and skin rituals.",
    description:
      "Cold-pressed without solvents or heat refinement to retain natural azadirachtin and essential fatty acids. Ideal for nourishing dry scalp, calming blemish-prone skin, and botanical body care.",
    ingredients:
      "100% Unrefined Cold-Pressed Azadirachta Indica (Neem) Seed Oil.",
    directions:
      "Warm 2–3 drops between palms and massage into scalp or damp skin. Can be diluted with jojoba or shea.",
    warnings:
      "For external use only. Perform a patch test before first use.",
    isTemporaryMock: true,
  },
  {
    id: "prod-4",
    name: "Restorative Shea & Calendula Balm",
    slug: "restorative-african-shea-calendula-butter",
    basePrice: 780000,
    salePrice: null,
    imageUrl: BRAND_IMAGES.products.sheaBalm,
    stock: 40,
    category: "Body & Balms",
    categorySlug: "body-balms",
    shortDescription:
      "Whipped unrefined West African shea butter infused with whole calendula petals for deep skin comfort.",
    description:
      "Slow-infused over low heat with dried calendula blossoms and whipped with unrefined Grade-A Nigerian shea butter to lock in lasting moisture without synthetic fragrances or mineral oils.",
    ingredients:
      "Unrefined Butyrospermum Parkii (Shea) Butter, Calendula Officinalis Flower Extract, Vitamin E.",
    directions:
      "Melt a small amount between clean hands and smooth over dry skin, elbows, or cuticles after bathing.",
    warnings:
      "Store below 28°C to maintain whipped texture.",
    isTemporaryMock: true,
  },
];

export const BOTANICAL_CATEGORIES = [
  {
    name: "Natural Teas",
    subtitle: "Calming & immunity infusions",
    href: "/shop?category=natural-teas",
    image: BRAND_IMAGES.products.herbalTea,
  },
  {
    name: "Herbal Extracts",
    subtitle: "Single-origin botanical powders",
    href: "/shop?category=herbal-extracts",
    image: BRAND_IMAGES.products.moringaPowder,
  },
  {
    name: "Botanical Oils",
    subtitle: "Cold-pressed & unrefined",
    href: "/shop?category=botanical-oils",
    image: BRAND_IMAGES.products.neemOil,
  },
  {
    name: "Body & Balms",
    subtitle: "Restorative shea & salves",
    href: "/shop?category=body-balms",
    image: BRAND_IMAGES.products.sheaBalm,
  },
] as const;

export const RESEARCH_PILLARS = [
  {
    number: "01",
    title: "Cold-Pressed & Shade-Dried",
    description:
      "Controlled low-temperature processing preserves delicate polyphenols, chlorophyll, and essential fatty acids.",
  },
  {
    number: "02",
    title: "Single-Origin Traceability",
    description:
      "Partnering directly with Nigerian botanical growers for harvest-batch transparency and consistent purity.",
  },
  {
    number: "03",
    title: "Zero Synthetic Additives",
    description:
      "Every vessel is formulated without artificial fragrances, fillers, or harsh chemical preservatives.",
  },
] as const;

export const WELLNESS_CUP_CARDS = [
  {
    name: "Ginger",
    subtitle: "Natural Digestive Harmony",
    slug: "vitality-herbal-tea-infusion",
    image: "/images/ingredients/ginger.jpg",
  },
  {
    name: "Hibiscus",
    subtitle: "Heart & Antioxidant Care",
    slug: "vitality-herbal-tea-infusion",
    image: "/images/ingredients/hibiscus.jpg",
  },
  {
    name: "Turmeric",
    subtitle: "Daily Soothing Balance",
    slug: "kemcare-pure-moringa-leaf-powder",
    image: "/images/ingredients/turmeric.jpg",
  },
  {
    name: "Moringa",
    subtitle: "Plant-Powered Vitality",
    slug: "kemcare-pure-moringa-leaf-powder",
    image: "/images/products/moringa-powder.jpg",
  },
] as const;

export const PLACEHOLDER_TESTIMONIALS = [
  {
    quote:
      "The purity and aroma of the loose-leaf infusions transformed my evening wind-down ritual.",
    author: "Amaka O.",
    location: "Lagos",
  },
  {
    quote:
      "Minimalist, honest, and noticeably fresh—you can tell every batch is handled with care.",
    author: "Tunde A.",
    location: "Abuja",
  },
  {
    quote:
      "My go-to for unrefined botanicals. Delivery was prompt and the packaging feels serene.",
    author: "Chidinma K.",
    location: "Port Harcourt",
  },
] as const;

export const PLACEHOLDER_ARTICLES = [
  {
    id: "art-1",
    title: "Top 5 Herbal Teas for Better Daily Immunity",
    slug: "ancient-power-of-moringa",
    excerpt:
      "Discover shade-dried Nigerian botanical infusions that support cellular vitality and calm.",
    featuredImage: BRAND_IMAGES.products.herbalTea,
    publishedAt: new Date("2026-11-18"),
    readingTimeMinutes: 4,
    category: { name: "Herbal Wisdom" },
    author: { name: "Kemcare Natural Apothecary" },
    content: `Moringa oleifera and traditional Nigerian herbal infusions have been revered across West Africa for generations as a botanical reservoir of wellness. Known locally as *Zogale* in the North, shade-dried leaves and whole flowers retain concentrated vital nutrition.

Rich in vitamins A, C, and E, as well as plant-available iron, calcium, and natural polyphenols, whole-leaf teas serve as an exceptional daily companion for busy modern lives.

### Why Whole Botanical Infusions Stand Apart
Unlike isolated synthetic supplements, natural botanicals work through synergy:
- **Bio-available Micronutrients**: Gentle on digestion and easily absorbed by the body.
- **Natural Antioxidants**: Flavonoids and polyphenols that help protect cells from everyday oxidative stress.
- **Sustained Calm & Energy**: Nourishes without caffeine spikes or afternoon crashes.

### How to Enjoy Your Daily Ritual
Steep 1–2 teaspoons of loose herbal blend in freshly boiled water for 5–7 minutes, or stir one level teaspoon of Kemcare Pure Moringa Powder into warm water with fresh lemon juice.`,
  },
  {
    id: "art-2",
    title: "The Power of Natural Herbs in Your Daily Diet",
    slug: "power-of-natural-herbs",
    excerpt:
      "How single-origin Moringa and whole botanical powders complement modern nutrition.",
    featuredImage: BRAND_IMAGES.products.moringaPowder,
    publishedAt: new Date("2026-11-12"),
    readingTimeMinutes: 5,
    category: { name: "Botanical Science" },
    author: { name: "Kemcare Natural Apothecary" },
    content: `Incorporating unrefined botanical powders into everyday meals is one of the simplest ways to bridge nutritional gaps without relying on synthetic tablets.

When leaves and roots are harvested at peak maturity and shade-dried slowly, their delicate phytonutrients, aromatic oils, and natural enzymes remain intact.

### Three Effortless Ways to Add Botanicals
- **Morning Warm Tonics**: Whisk turmeric, ginger, or moringa into warm water with raw honey.
- **Smoothies & Oats**: Add a teaspoon of nutrient-dense leaf powder to breakfast bowls.
- **Evening Infusions**: Wind down with caffeine-free hibiscus and lemongrass tea.

Small, consistent daily habits compound over weeks into noticeable steadiness in energy, digestion, and skin clarity.`,
  },
  {
    id: "art-3",
    title: "Simple Wellness Habits for a Healthier You",
    slug: "simple-wellness-habits",
    excerpt:
      "Practical morning and evening botanical rituals designed for lasting balance.",
    featuredImage: BRAND_IMAGES.products.sheaBalm,
    publishedAt: new Date("2026-11-05"),
    readingTimeMinutes: 4,
    category: { name: "Daily Rituals" },
    author: { name: "Kemcare Natural Apothecary" },
    content: `Lasting wellness rarely comes from dramatic overnight overhauls. Instead, it grows out of quiet, repeatable daily rituals that honour your body's natural rhythms.

### Morning Grounding
Begin with hydration before caffeine—warm water infused with ginger or lemon gently wakes the digestive system.

### Mindful Skin & Body Care
After an evening bath, seal in moisture with unrefined cold-pressed oils or whipped shea and calendula balm. Natural plant lipids support the skin barrier without synthetic fragrance overload.

### Restorative Evenings
Step away from bright screens thirty minutes before sleep and enjoy a warm, caffeine-free herbal infusion to signal rest.`,
  },
];
