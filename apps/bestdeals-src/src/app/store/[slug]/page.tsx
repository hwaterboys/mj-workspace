import { notFound } from "next/navigation";
import { DealListing } from "@/components/DealListing";
import { activeDeals } from "@/lib/deals";
import { pageMeta } from "@/lib/seo";
import { storeMap, stores } from "@/lib/taxonomy";
import type { Metadata } from "next";

export const dynamicParams = false;

export function generateStaticParams() {
  return stores.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = storeMap[slug];
  if (!store) return { title: "Store" };
  return pageMeta({
    title: `${store.name} deals`,
    description: `Sample Best Deals listings associated with ${store.name}. Example data only.`,
    path: `/store/${store.id}`,
  });
}

export default async function StorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = storeMap[slug];
  if (!store) notFound();
  const deals = activeDeals().filter((d) => d.storeId === store.id);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        Store
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2">{store.name}</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Example offers tagged to {store.name}. Prices are demonstration data,
        not live store promotions.
      </p>
      <div className="mt-8">
        <DealListing
          deals={deals}
          heading={`${store.name} sample deals`}
          headingLevel="h2"
        />
      </div>
    </div>
  );
}
