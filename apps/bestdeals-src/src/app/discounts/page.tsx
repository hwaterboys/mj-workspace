import { DealListing } from "@/components/DealListing";
import { activeDeals } from "@/lib/deals";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = pageMeta({
  title: "Senior, military & student discounts",
  description:
    "Sample deals tagged for senior, military, or student shoppers. Example data only.",
  path: "/discounts",
});

export default function DiscountsPage() {
  const deals = activeDeals().filter((d) => (d.audiences?.length ?? 0) > 0);
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        Special rates
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2">
        Senior, military &amp; student
      </h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        A filter over sample deals tagged for a specific audience. Real
        programs usually need ID verification at the merchant.
      </p>
      <div className="mt-8">
        <DealListing
          deals={deals}
          heading="Tagged sample discounts"
          headingLevel="h2"
        />
      </div>
    </div>
  );
}
