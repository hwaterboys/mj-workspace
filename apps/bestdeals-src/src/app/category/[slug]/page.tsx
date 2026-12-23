import { notFound } from "next/navigation";
import { DealListing } from "@/components/DealListing";
import { activeDeals } from "@/lib/deals";
import { pageMeta } from "@/lib/seo";
import { categories, categoryMap } from "@/lib/taxonomy";
import type { CategoryId } from "@/lib/types";
import type { Metadata } from "next";

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryMap[slug as CategoryId];
  if (!cat) return { title: "Category" };
  return pageMeta({
    title: cat.name,
    description: `${cat.description} Sample / example offers only.`,
    path: `/category/${cat.id}`,
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = categoryMap[slug as CategoryId];
  if (!cat) notFound();
  const deals = activeDeals().filter((d) => d.categoryId === cat.id);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        Category
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2">{cat.name}</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">{cat.description}</p>
      <p className="mt-1 text-xs text-sample uppercase tracking-wide">
        Example data — not live promotions
      </p>
      <div className="mt-8">
        <DealListing
          deals={deals}
          hideCategory
          heading={`${cat.name} deals`}
          headingLevel="h2"
        />
      </div>
    </div>
  );
}
