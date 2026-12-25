import type { Metadata } from "next";
import { absUrl, siteUrl, withTrailingSlash } from "./site";

function ogImageFor(path: string): string {
  const p = (path.split("?")[0] || "/").replace(/\/$/, "") || "/";
  if (p === "/deals") return absUrl("/og/deals.png");
  if (p.startsWith("/deal/")) {
    const slug = p.slice("/deal/".length);
    return absUrl(`/og/deal-${slug}.png`);
  }
  if (p.startsWith("/category/")) {
    const slug = p.slice("/category/".length);
    return absUrl(`/og/category-${slug}.png`);
  }
  if (p.startsWith("/store/")) {
    const slug = p.slice("/store/".length);
    return absUrl(`/og/store-${slug}.png`);
  }
  return absUrl("/og/home.png");
}

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const url = absUrl(withTrailingSlash(opts.path));
  const index = opts.index !== false;
  return {
    metadataBase: new URL(`${siteUrl()}/`),
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: "Best Deals",
      type: "website",
      images: [{ url: ogImageFor(opts.path), width: 1200, height: 630, alt: opts.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [ogImageFor(opts.path)],
    },
  };
}
