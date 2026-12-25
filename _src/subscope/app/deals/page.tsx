import Link from "next/link";
import DealList from "@/components/deals/DealList";
import { DealCard, SampleNotice } from "@/components/deals/DealParts";
import { activeDeals, featuredDeal } from "@/lib/deals/deals";
import { categories } from "@/lib/deals/taxonomy";

export const metadata = {
  title: "Deals: sample listings",
  description: "A preview of the SubScope Deals section: sample deals in 15 categories with senior, military and student filters. All listings are example data.",
};

export default function Deals() {
  const deals = activeDeals();
  const featured = featuredDeal(deals);
  const counts = new Map<string, number>();
  for (const d of deals) counts.set(d.categoryId, (counts.get(d.categoryId) || 0) + 1);
  return (
    <>
      <section className="hero hero-slim">
        <div className="wrap">
          <p className="eyebrow">Deals · preview with sample data</p>
          <h1>Deals worth a look</h1>
          <p className="lead">Browse deals by category, or filter for senior, military and student discounts. These listings are examples while we line up real affiliate partners.</p>
          <div className="hero-actions">
            <a className="btn" href="#deals">Search &amp; filter</a>
            <a className="btn ghost" href="#categories">Browse categories</a>
          </div>
        </div>
      </section>
      <div className="wrap deals-wrap">
        <SampleNotice />
        {featured && (
          <section aria-labelledby="dotd-h" className="dotd">
            <h2 id="dotd-h" style={{ marginTop: 0 }}>Deal of the Day <span className="muted small">(sample)</span></h2>
            <DealCard deal={featured} h="h3" />
          </section>
        )}
        <section id="categories" aria-labelledby="cat-h">
          <h2 id="cat-h" style={{ marginTop: 0 }}>Categories</h2>
          <div className="dcat-grid">
            {categories.map((c) => (
              <Link key={c.id} href={`/deals/category/${c.id}`} className="card dcat">
                <b>{c.name}</b>
                <span className="muted small">{c.blurb}</span>
                <span className="small dcat-n">{counts.get(c.id) || 0} sample {counts.get(c.id) === 1 ? "deal" : "deals"}</span>
              </Link>
            ))}
          </div>
        </section>
        <DealList deals={deals} action="/deals" showCategory heading="All sample deals" />
        <p className="small muted">
          Looking for something else? See the <Link href="/">biggest subscription price hikes</Link> or check <Link href="/tradeoff">TradeOff</Link> for cheaper prescriptions and help paying for care. Some links on this page may earn us a commission. <Link href="/disclosure">Read the disclosure</Link>.
        </p>
      </div>
    </>
  );
}
