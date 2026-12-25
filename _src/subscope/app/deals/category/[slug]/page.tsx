import Link from "next/link";
import { notFound } from "next/navigation";
import DealList from "@/components/deals/DealList";
import { SampleNotice } from "@/components/deals/DealParts";
import { activeDeals } from "@/lib/deals/deals";
import { categories, categoryMap } from "@/lib/deals/taxonomy";
import type { CategoryId } from "@/lib/deals/types";

export const dynamicParams = false;
export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = categoryMap[slug as CategoryId];
  return c ? { title: `${c.name} deals (sample)`, description: `${c.description} Sample listings only.` } : { title: "Deals" };
}

export default async function Category({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categoryMap[slug as CategoryId];
  if (!cat) notFound();
  const deals = activeDeals().filter((d) => d.categoryId === cat.id);
  return (
    <>
      <div className="page-head"><div className="wrap">
        <p className="crumbs"><Link href="/deals">Deals</Link> / {cat.name}</p>
        <h1>{cat.name}</h1>
        <p className="muted">{cat.description}</p>
      </div></div>
      <div className="wrap deals-wrap">
        <SampleNotice />
        <nav aria-label="Deal categories" className="dcat-pills">
          {categories.map((c) => <Link key={c.id} href={`/deals/category/${c.id}`} className={`aud-chip ${c.id === cat.id ? "on" : ""}`} aria-current={c.id === cat.id ? "page" : undefined}>{c.name}</Link>)}
        </nav>
        <DealList deals={deals} action={`/deals/category/${cat.id}`} showCategory={false} heading={`${cat.name}: sample deals`} lockedCategory={cat.id} />
      </div>
    </>
  );
}
