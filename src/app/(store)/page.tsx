import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { NatureUnfoldsExperience } from "@/components/storefront/NatureUnfoldsExperience";
import { NewsletterSubscribeForm } from "@/components/storefront/NewsletterSubscribeForm";
import {
  FeaturedProductsGrid,
  FeaturedProductsSkeleton,
  JournalArticlesGrid,
  JournalArticlesSkeleton,
} from "@/components/storefront/HomepageAsyncSections";
import { BRAND_IMAGES } from "@/config/brand-assets";
import "./home.css";

export const instant = false;

const collections = [
  { title: "Herbal teas", category: "natural-teas", image: BRAND_IMAGES.ingredients.cupTea },
  { title: "Herbal powders", category: "herbal-extracts", image: BRAND_IMAGES.products.moringaPowder },
  { title: "Botanical oils", category: "botanical-oils", image: BRAND_IMAGES.products.neemOil },
  { title: "Body balms", category: "body-balms", image: BRAND_IMAGES.products.sheaBalm },
];

function Heading({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="kem-home-heading">
      <h2>{title}</h2>
      <Link href={href}>{link} <ArrowRight size={18}/></Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="kem-home">
      <NatureUnfoldsExperience />
      <section className="kem-home-block" id="collections">
        <Heading title="Shop by collection" href="/shop" link="Shop all"/>
        <div className="kem-home-collections">
          {collections.map(({ title, category, image }) => (
            <Link key={category} href={"/shop?category=" + category}>
              <div>
                <Image src={image} alt="" fill sizes="(max-width: 760px) 44vw, 22vw"/>
              </div>
              <span>{title}<ArrowUpRight size={20}/></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="kem-home-story">
        <Image src={BRAND_IMAGES.hero.canopyBackdrop} alt="" fill sizes="100vw"/>
        <div>
          <span>Our roots</span>
          <h2>Grown in Nigeria.<br/><em>Made with care.</em></h2>
          <p>We shade-dry our leaves and cold-press our oils in small batches. These gentle methods keep the character of each plant in every cup, spoonful and drop.</p>
          <Link href="/about">Discover our process <ArrowRight size={18}/></Link>
        </div>
      </section>

      <section className="kem-home-block">
        <Heading title="Featured products" href="/shop" link="All products"/>
        <Suspense fallback={<FeaturedProductsSkeleton />}>
          <FeaturedProductsGrid />
        </Suspense>
      </section>
      <section className="kem-home-block">
        <Heading title="The Kemcare Journal" href="/journal" link="All stories"/>
        <Suspense fallback={<JournalArticlesSkeleton />}>
          <JournalArticlesGrid />
        </Suspense>
      </section>
      <section className="kem-home-news">
        <div>
          <h2>Letters from Kemcare</h2>
          <p>Seasonal guides, new harvests and ideas for your daily rituals.</p>
        </div>
        <NewsletterSubscribeForm source="HOMEPAGE_BANNER" variant="pill"/>
      </section>
    </div>
  );
}
