import Link from "next/link";
import RankedList from "@/components/RankedList";
import { rankEntities, type RankRow } from "@/lib/rank";

export const metadata = {
  title: "Biggest price increases, last 5 years",
  description: "A ranked, sourced list of subscription and membership price increases from December 2021 to now. Click any row for the five-year history.",
};

export default function Home() {
  const { ranked, unranked } = rankEntities();
  const rows: RankRow[] = [...ranked];
  return (
    <>
      <section className="hero hero-rank">
        <div className="wrap">
          <p className="eyebrow">Dec 2021 – now · sourced prices only</p>
          <h1>Biggest price increases, last 5 years</h1>
          <p className="lead">Each row is one service, measured on a single main plan. Click a row for the year-by-year history and the sources behind every hike.</p>
        </div>
      </section>
      <div className="wrap">
        <nav aria-label="Three ways SubScope helps" className="onestop">
          <a href="#ranking" className="card onestop-card os-hikes" aria-current="page">
            <span className="os-tag">Price hikes</span>
            <b>See who is raising prices</b>
            <span className="muted">Ranked, sourced subscription and membership increases. You&apos;re here.</span>
          </a>
          <Link href="/tradeoff" className="card onestop-card os-tradeoff">
            <span className="os-tag">TradeOff</span>
            <b>Cut the cost of care</b>
            <span className="muted">Cheaper prescriptions, cash prices and help paying medical bills.</span>
            <span className="os-go">Open TradeOff →</span>
          </Link>
          <Link href="/deals" className="card onestop-card os-deals">
            <span className="os-tag">Deals</span>
            <b>Find a better price</b>
            <span className="muted">Deals in 15 categories with senior, military and student filters (sample listings for now).</span>
            <span className="os-go">Browse deals →</span>
          </Link>
        </nav>
      </div>
      <div className="wrap rank-page" id="ranking">
        <RankedList rows={rows} unranked={unranked} />
        <p className="rank-note">
          <b>How to read this.</b> “Dec 2021 to now” means we have a sourced price in effect on 1 December 2021. “Since 2023” (or another year) means we don’t have a price at the start of the window, so the change is measured from the earliest sourced price in the period — not a full five years. Dollar and percent changes use the plan named in the row; other plans are on the detail page.
          Looking for the same item priced differently by ZIP or gas station? See <Link href="/price-discrimination">price differences</Link>.
        </p>
      </div>
    </>
  );
}
