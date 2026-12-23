import { notFound } from "next/navigation";
import { DealDetail } from "@/components/DealDetail";
import { getDealBySlug, isExpired, readDeals } from "@/lib/deals";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamicParams = false;

export function generateStaticParams() {
  return readDeals().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const deal = getDealBySlug(slug);
  if (!deal) return { title: "Deal" };
  const expired = isExpired(deal);
  const suffix = deal.isSample ? " (sample)" : "";
  return pageMeta({
    title: `${deal.title}${suffix}`,
    description: `${deal.description} This is example / sample data, not a live promotion.`,
    path: `/deal/${deal.slug}`,
    index: !expired,
  });
}

export default async function DealPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const deal = getDealBySlug(slug);
  if (!deal) notFound();
  return <DealDetail deal={deal} />;
}
