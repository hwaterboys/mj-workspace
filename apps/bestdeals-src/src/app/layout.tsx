import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SampleBanner } from "@/components/SampleBanner";
import { absUrl, siteUrl } from "@/lib/site";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${siteUrl()}/`),
  title: {
    default: "Best Deals — Today's best finds",
    template: "%s · Best Deals",
  },
  description:
    "A daily deals desk for cruises, travel, tech, cars, Amazon, Walmart, and more. Sample demonstration data until live feeds are connected.",
  openGraph: {
    type: "website",
    siteName: "Best Deals",
    images: [{ url: absUrl("/og/home.png"), width: 1200, height: 630, alt: "Best Deals" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [absUrl("/og/home.png")],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <SampleBanner />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
