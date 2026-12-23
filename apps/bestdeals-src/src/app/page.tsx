import type { Metadata } from "next";
import { HomeDesk } from "@/components/HomeDesk";
import { activeDeals } from "@/lib/deals";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Best Deals — Today's best finds",
  description:
    "A daily deals desk for cruises, travel, tech, cars, Amazon, Walmart, and more. Sample demonstration data until live feeds are connected.",
  path: "/",
});

export default function HomePage() {
  return <HomeDesk deals={activeDeals()} />;
}
