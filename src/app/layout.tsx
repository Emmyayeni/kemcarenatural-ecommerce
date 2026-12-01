import type { Metadata, Viewport } from "next";
import { Geist, Inter, Playfair_Display } from "next/font/google";
import { CartProvider } from "@/lib/cart/CartContext";
import { WishlistProvider } from "@/lib/cart/WishlistContext";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Kemcare Natural",
    default: "Kemcare Natural | Pure Botanical Wellness & Herbal Formulations",
  },
  description:
    "Discover thoughtfully crafted Nigerian botanical teas, single-origin herbal powders, cold-pressed oils, and restorative natural wellness rituals.",
  keywords: [
    "natural wellness",
    "herbal products",
    "botanical skincare",
    "moringa powder",
    "Nigeria wellness",
    "Kemcare Natural",
  ],
  authors: [{ name: "Kemcare Natural" }],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "Kemcare Natural",
    title: "Kemcare Natural | Pure Botanical Wellness & Herbal Formulations",
    description:
      "Thoughtfully crafted Nigerian botanical teas, herbal powders, and restorative natural wellness rituals.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#173D2A",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-body bg-ivory text-charcoal selection:bg-sage selection:text-forest">
        <WishlistProvider>
          <CartProvider>{children}</CartProvider>
        </WishlistProvider>
      </body>
    </html>
  );
}
