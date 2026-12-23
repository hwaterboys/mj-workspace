import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About",
  description:
    "How Best Deals works, why listings are marked as sample data, and how to add real offers later.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        The desk
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2">About Best Deals</h1>
      <div className="prose-like mt-8 space-y-5 text-[17px] leading-relaxed text-ink">
        <p>
          Best Deals is a daily deals site covering cruises, travel, tech,
          cars, Amazon, Walmart, groceries, home, fashion, gaming, dining,
          subscriptions, gift cards, freebies, and local events — with a
          dedicated filter for senior, military, and student discounts.
        </p>
        <p>
          <strong>Every price on this preview is sample / example data.</strong>{" "}
          Nothing here is a live promotion, and buttons that leave the site
          simply open a store homepage (with optional affiliate parameters
          once you add IDs).
        </p>
        <p>
          Deals live in a JSON file so they are easy to edit, then the site is
          rebuilt as static pages. Email alerts are not open on this preview,
          and no addresses are collected. See our{" "}
          <Link href="/disclosure" className="underline hover:text-gold">
            advertising disclosure
          </Link>
          ,{" "}
          <Link href="/privacy" className="underline hover:text-gold">
            privacy policy
          </Link>
          , and{" "}
          <Link href="/terms" className="underline hover:text-gold">
            terms of use
          </Link>
          .
        </p>
        <p>
          The data model is ready for retailer and affiliate feeds later
          (Amazon PA-API, Rakuten, CJ, Impact, and similar). See the project
          README and <code>src/lib/feeds/adapter.ts</code> for where to hook
          those in.
        </p>
        <p>
          Ready to browse? Start with{" "}
          <Link href="/deals" className="underline hover:text-gold">
            all of today&apos;s sample deals
          </Link>{" "}
          or the featured pick on the{" "}
          <Link href="/" className="underline hover:text-gold">
            home page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
