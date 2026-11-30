import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as dotenv from "dotenv";
import bcrypt from "bcryptjs";
import * as schema from "../schema";

dotenv.config({ path: ".env.local" });
dotenv.config();

const connectionString =
  process.env.DATABASE_URL ||
  "postgres://postgres:postgres@localhost:5432/kemcare";

const sql = neon(connectionString);
const db = drizzle(sql, { schema });

async function seed() {
  console.log("🌱 Seeding Kemcare Natural database...");

  // 1. Seed Admin User
  const adminSalt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash("KemcareAdmin2026!", adminSalt);

  const [adminUser] = await db
    .insert(schema.users)
    .values({
      name: "Kemcare Admin",
      email: "admin@kemcarenatural.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      status: "ACTIVE",
      phone: "+2348012345678",
      emailVerified: new Date(),
    })
    .onConflictDoNothing()
    .returning();

  console.log("✓ Admin user created/verified (admin@kemcarenatural.com)");

  // 2. Seed Sample Customer
  const customerSalt = await bcrypt.genSalt(10);
  const customerPasswordHash = await bcrypt.hash("KemcareCustomer2026!", customerSalt);

  const [customerUser] = await db
    .insert(schema.users)
    .values({
      name: "Amaka Adeleke",
      email: "customer@example.com",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
      status: "ACTIVE",
      phone: "+2348098765432",
      emailVerified: new Date(),
    })
    .onConflictDoNothing()
    .returning();

  if (customerUser) {
    const [profile] = await db
      .insert(schema.customerProfiles)
      .values({
        userId: customerUser.id,
        marketingConsent: true,
      })
      .onConflictDoNothing()
      .returning();

    if (profile) {
      await db.insert(schema.customerAddresses).values({
        profileId: profile.id,
        label: "Home",
        recipientName: "Amaka Adeleke",
        recipientPhone: "+2348098765432",
        streetAddress: "14 Admiralty Way, Lekki Phase 1",
        city: "Lekki",
        state: "Lagos",
        postalCode: "105102",
        country: "Nigeria",
        isDefaultShipping: true,
        isDefaultBilling: true,
      });
    }
  }

  console.log("✓ Customer user created (customer@example.com)");

  // 3. Seed Categories
  const categoriesData = [
    {
      name: "Herbal Extracts & Powders",
      slug: "herbal-extracts",
      description: "Concentrated, pure botanical extracts supporting holistic daily balance.",
    },
    {
      name: "Natural Wellness Teas",
      slug: "natural-teas",
      description: "Hand-blended loose leaf and herbal infusions for calm, digestion and vitality.",
    },
    {
      name: "Pure Botanical Oils",
      slug: "botanical-oils",
      description: "Cold-pressed therapeutic seed and plant oils crafted in Nigeria.",
    },
    {
      name: "Organic Body & Balms",
      slug: "body-balms",
      description: "Restorative unrefined African butters and herbal botanical salves.",
    },
  ];

  const createdCategories: Record<string, string> = {};

  for (const cat of categoriesData) {
    const [created] = await db
      .insert(schema.categories)
      .values(cat)
      .onConflictDoNothing()
      .returning();
    if (created) {
      createdCategories[cat.slug] = created.id;
    }
  }

  console.log("✓ Categories seeded");

  // 4. Seed Products
  const sampleProducts = [
    {
      name: "Kemcare Pure Moringa Leaf Powder",
      slug: "kemcare-pure-moringa-leaf-powder",
      shortDescription:
        "100% organic, shade-dried Nigerian Moringa oleifera powder rich in antioxidants and vital minerals.",
      description:
        "Our Moringa Oleifera is ethically harvested from certified organic farms in Northern Nigeria. Gently dried at low temperatures to preserve chlorophyll, iron, and plant-derived antioxidants.",
      ingredients: "100% Certified Organic Shade-Dried Moringa Oleifera Leaf Powder.",
      directions: "Mix 1 teaspoon daily into warm water, morning smoothies, juices, or porridge.",
      warnings: "Store in a cool dry place away from direct sunlight. Reseal pouch tightly.",
      sku: "KEM-MOR-250G",
      basePrice: 850000, // ₦8,500.00
      salePrice: 750000, // ₦7,500.00
      costPrice: 350000,
      isPublished: true,
      isFeatured: true,
      stock: 45,
      categorySlug: "herbal-extracts",
      imageUrl: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Vitality Herbal Tea Infusion",
      slug: "vitality-herbal-tea-infusion",
      shortDescription:
        "Energizing and soothing herbal infusion crafted with wild lemongrass, ginger root and hibiscus petals.",
      description:
        "A revitalizing wellness blend formulated to promote calm clarity, gentle digestion, and cellular hydration. Free from synthetic flavors, artificial caffeine, or preservatives.",
      ingredients: "Wild Lemongrass (Cymbopogon), Sun-Dried Ginger Root, Zobo (Hibiscus Sabdariffa), Cinnamon Bark.",
      directions: "Steep 1 tea pouch in freshly boiled water (95°C) for 5-7 minutes. Enjoy warm or chilled over ice.",
      warnings: "Consult your healthcare professional if pregnant or nursing.",
      sku: "KEM-TEA-20P",
      basePrice: 650000, // ₦6,500.00
      salePrice: null,
      costPrice: 280000,
      isPublished: true,
      isFeatured: true,
      stock: 60,
      categorySlug: "natural-teas",
      imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Organic Cold-Pressed Neem Oil",
      slug: "organic-cold-pressed-neem-oil",
      shortDescription:
        "Unrefined, raw neem seed oil with powerful antibacterial, clarifying and scalp-nourishing properties.",
      description:
        "Known in traditional Nigerian apothecary for centuries, our cold-pressed neem oil provides intense relief for troubled skin and dry scalp conditions.",
      ingredients: "100% Virgin Cold-Pressed Azadirachta Indica (Neem) Seed Oil.",
      directions: "Apply a few drops directly to target blemishes or dilute into carrier oils for scalp massages.",
      warnings: "For topical use only. Distinctive earthy aroma is natural.",
      sku: "KEM-OIL-100ML",
      basePrice: 520000, // ₦5,200.00
      salePrice: null,
      costPrice: 210000,
      isPublished: true,
      isFeatured: false,
      stock: 35,
      categorySlug: "botanical-oils",
      imageUrl: "https://images.unsplash.com/photo-1608248597359-0a6042ef620e?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Restorative African Shea & Calendula Butter",
      slug: "restorative-african-shea-calendula-butter",
      shortDescription:
        "Handcrafted whipped unrefined shea butter infused with solar-macerated calendula and cold-pressed baobab.",
      description:
        "Provides barrier-repairing hydration for very dry, sensitive, or eczema-prone skin. Melt-in texture with zero greasiness.",
      ingredients: "Raw Unrefined Butyrospermum Parkii (Shea Butter), Calendula Officinalis Extract, Adansonia Digitata (Baobab) Seed Oil.",
      directions: "Warm between palms and massage gently onto clean skin after bathing.",
      warnings: "External use only. Avoid contact with eyes.",
      sku: "KEM-BTR-200G",
      basePrice: 780000, // ₦7,800.00
      salePrice: null,
      costPrice: 320000,
      isPublished: true,
      isFeatured: true,
      stock: 40,
      categorySlug: "body-balms",
      imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
    },
  ];

  for (const prod of sampleProducts) {
    const [createdProduct] = await db
      .insert(schema.products)
      .values({
        name: prod.name,
        slug: prod.slug,
        shortDescription: prod.shortDescription,
        description: prod.description,
        ingredients: prod.ingredients,
        directions: prod.directions,
        warnings: prod.warnings,
        sku: prod.sku,
        basePrice: prod.basePrice,
        salePrice: prod.salePrice,
        costPrice: prod.costPrice,
        isPublished: prod.isPublished,
        isFeatured: prod.isFeatured,
      })
      .onConflictDoNothing()
      .returning();

    if (createdProduct) {
      // Image
      await db.insert(schema.productImages).values({
        productId: createdProduct.id,
        url: prod.imageUrl,
        altText: prod.name,
        isPrimary: true,
      });

      // Category link
      const categoryId = createdCategories[prod.categorySlug];
      if (categoryId) {
        await db.insert(schema.productCategories).values({
          productId: createdProduct.id,
          categoryId: categoryId,
        });
      }

      // Inventory record
      await db.insert(schema.inventory).values({
        productId: createdProduct.id,
        physicalStock: prod.stock,
        availableQuantity: prod.stock,
        reservedQuantity: 0,
        soldQuantity: 0,
        lowStockThreshold: 5,
      });
    }
  }

  console.log("✓ Sample products and inventory records created");

  // 5. Seed Article / Blog Category & Initial Post
  const [articleCat] = await db
    .insert(schema.articleCategories)
    .values({
      name: "Herbal Wisdom",
      slug: "herbal-wisdom",
      description: "Deep dives into Nigerian botanicals, research, and holistic self-care practices.",
    })
    .onConflictDoNothing()
    .returning();

  if (adminUser) {
    await db
      .insert(schema.articles)
      .values({
        title: "The Ancient Power of Moringa: Nigeria's Green Miracle for Modern Vitality",
        slug: "ancient-power-of-moringa",
        excerpt:
          "Explore the rich bio-active profile of Moringa Oleifera and how incorporating this nutrient-dense tree into your daily rituals cultivates lasting resilience.",
        content: `Moringa oleifera has been revered across Nigeria and West Africa for generations as a botanical reservoir of wellness. 

Rich in vitamins A, C, and E, as well as plant-available iron, calcium, and essential amino acids, Moringa serves as an exceptional whole-food companion for busy modern lives.

### Why Moringa Stands Apart
Unlike isolated synthetic supplements, natural botanicals work through synergy:
- **Bio-available Micronutrients**: Gentle on digestion and easily absorbed by the body.
- **Natural Antioxidants**: Flavonoids and polyphenols that combat cellular oxidative stress.
- **Sustained Energy**: Nourishes without the caffeine spike or subsequent crash.

### How to Enjoy Your Daily Ritual
We recommend stirring one level teaspoon of Kemcare Pure Moringa Powder into warm water with a touch of fresh lemon juice, or blending it effortlessly into your morning smoothie bowl.`,
        featuredImage: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=80",
        authorId: adminUser.id,
        categoryId: articleCat?.id,
        status: "PUBLISHED",
        publishedAt: new Date(),
        readingTimeMinutes: 4,
      })
      .onConflictDoNothing();
  }

  console.log("✓ Journal article seeded");

  // 6. Seed Store Settings
  const settings = [
    { key: "store_name", value: { text: "Kemcare Natural" } },
    { key: "support_email", value: { email: "wellness@kemcarenatural.com" } },
    { key: "support_phone", value: { phone: "+234 800 KEMCARE" } },
    { key: "standard_delivery_fee", value: { amountKobo: 250000 } },
    { key: "free_delivery_threshold", value: { amountKobo: 3000000 } },
    { key: "currency", value: { code: "NGN", symbol: "₦" } },
  ];

  for (const s of settings) {
    await db
      .insert(schema.storeSettings)
      .values(s)
      .onConflictDoNothing();
  }

  console.log("✓ Store settings seeded");
  console.log("✨ Seeding completed successfully!");
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
