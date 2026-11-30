import type { Metadata, Viewport } from "next";
import { Manrope, Inter } from "next/font/google";
import { CartProvider } from "@/lib/cart/CartContext";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Kemcare Natural",
    default: "Kemcare Natural | A More Thoughtful Way to Wellness",
  },
  description:
    "Discover thoughtfully selected natural wellness products designed to complement your everyday wellbeing routine.",
  keywords: [
    "natural wellness",
    "herbal products",
    "skincare",
    "botanical wellness",
    "Nigeria wellness",
    "Kemcare Natural",
  ],
  authors: [{ name: "Kemcare Natural" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-body bg-cream text-charcoal">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
