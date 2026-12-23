import type { Metadata } from "next";
import { DealListing } from "@/components/DealListing";
import { activeDeals } from "@/lib/deals";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "All deals",
  description:
    "Browse every sample deal of the day. Filter by store, category, or senior, military, and student discounts.",
  path: "/deals",
});

export default function DealsPage() {
  const deals = activeDeals();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <DealListing
        deals={deals}
        heading="All of today's sample deals"
        headingLevel="h1"
      />
    </div>
  );
}
