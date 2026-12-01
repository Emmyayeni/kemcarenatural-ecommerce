/**
 * Centralised Asset & Placeholder Content Registry for Kemcare Natural.
 *
 * All temporary imagery, editorial copy, and sample product/journal records
 * live here so real photography and database records can be swapped in without
 * touching any animation or layout components.
 */

export const BRAND_IMAGES = {
  logo: "/images/logo-badge.jpg",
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
  },
  {
    id: "art-2",
    title: "The Power of Natural Herbs in Your Daily Diet",
    slug: "power-of-natural-herbs",
    excerpt:
      "How single-origin Moringa and whole botanical powders complement modern nutrition.",
    featuredImage: BRAND_IMAGES.products.moringaPowder,
    publishedAt: new Date("2026-11-12"),
  },
  {
    id: "art-3",
    title: "Simple Wellness Habits for a Healthier You",
    slug: "simple-wellness-habits",
    excerpt:
      "Practical morning and evening botanical rituals designed for lasting balance.",
    featuredImage: BRAND_IMAGES.products.sheaBalm,
    publishedAt: new Date("2026-11-05"),
  },
];
