import Link from "next/link";
import { FEATURED_STAT } from "@/lib/stat";
import { stats } from "@/lib/data";
import { observations, studies } from "@/lib/pd";
import { withBase } from "@/lib/paths";
export const metadata = { title: "About & methodology" };

export default function About() {
  const s = stats(), sub = stats("subscriptions"), mem = stats("memberships");
  const obs = observations("retail").length + observations("gas").length;
  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>About &amp; methodology</h1>
        <p className="muted">SubScope exists because price creep works best when nobody is keeping track.</p>
      </div></div>
      <div className="wrap prose" style={{ padding: "12px 20px 56px" }}>
        <h2>Why</h2>
        <p>
          Subscriptions and memberships rarely get more expensive all at once. A plan goes up a dollar, a cheaper tier disappears for new
          members, a feature you used for free now needs the premium plan. Each change is small enough to miss. Together they add up.
          It shows in what people say: according to <a href={FEATURED_STAT.url} target="_blank" rel="noopener noreferrer">{FEATURED_STAT.sourceName}</a>, {FEATURED_STAT.precise}
        </p>
        <h2>Categories</h2>
        <ul>
          <li><b><Link href="/subscriptions">Subscriptions</Link>:</b> streaming, music, software and gaming. A dated, sourced history per app, grouped by year.</li>
          <li><b><Link href="/memberships">Memberships</Link>:</b> warehouse clubs, retail memberships and gyms. Same format: fee changes by year, each linked to the company&apos;s announcement or a major news report.</li>
          <li><b><Link href="/price-discrimination">Price discrimination</Link>:</b> the same item, or the same brand of gas, priced differently by ZIP code or station. Built from published research, official EIA averages, and moderated reader observations.</li>
        </ul>
        <h2>What we track (subscriptions &amp; memberships)</h2>
        <ul>
          <li><b>Price hike:</b> the list price of an existing plan goes up.</li>
          <li><b>New paywall:</b> something that was included now costs extra, a free tier gets capped, or a new paid add-on is needed to keep what you had.</li>
          <li><b>Moved to premium:</b> a feature or plan is pulled from a cheaper tier so you need a pricier one to get it.</li>
        </ul>
        <h2>The 5-year ranking</h2>
        <p>
          The home page ranks each service by the percent increase on one consistent headline plan
          (the main consumer tier: for example Netflix Standard, Spotify Individual, Costco Gold Star)
          from 1 December 2021 to now. If we have no sourced price in effect on that date, we start
          from the earliest price inside the window and label the row “since 2023” (or whichever year).
          We never fill in a missing price. Click a row for a 2021–2026 table, a short summary, and the sourced change log.
        </p>
        <h2>Our rules</h2>
        <ol>
          <li><b>Every entry links to a source.</b> An official announcement or help page where possible, otherwise reporting from an established outlet that states the old and new terms.</li>
          <li><b>We don&apos;t guess.</b> If a source doesn&apos;t give an old price, we leave it blank instead of estimating.</li>
          <li><b>Dates are the announcement date</b> unless noted; when a different effective date is reported we show it too.</li>
          <li><b>Prices are US list prices</b> unless the entry says otherwise. Taxes, app-store markups and promotions are excluded.</li>
          <li><b>Reader reports are moderated.</b> Nothing from the <Link href="/report">report form</Link> is published automatically. An editor checks the source first.</li>
          <li><b>Corrections are welcome.</b> If we got something wrong, <Link href="/report">send a report</Link> with a source and we&apos;ll fix it.</li>
        </ol>
        <h2>Price discrimination: how we handle it</h2>
        <ul>
          <li><b>No scraping against a site&apos;s terms.</b> Walmart&apos;s and GasBuddy&apos;s terms prohibit automated collection, so we don&apos;t collect from them. Official APIs (Walmart Affiliate API, Google Places fuel prices) need approval or paid keys with storage limits, and aren&apos;t connected yet.</li>
          <li><b>Official data is labeled as averages.</b> EIA&apos;s weekly gasoline prices are area averages across all brands. They show geographic differences, not one brand charging two prices.</li>
          <li><b>Study findings are dated snapshots.</b> We quote them with their period and link the paper.</li>
          <li><b>Reader prices are moderated.</b> Each needs an item, a store or brand, a ZIP code, a price and the date it was seen. A receipt or photo link helps. Only approved rows are shown, and we only call something a spread once at least two locations are recorded.</li>
          <li><b>No invented numbers.</b> If we don&apos;t have the data, the page says so.</li>
        </ul>
        <h2>Current coverage</h2>
        <p>{s.changes} sourced changes across {s.apps} entries: {sub.changes} for {sub.apps} subscriptions and {mem.changes} for {mem.apps} memberships. On the price-discrimination page: {studies().length} cited studies, the latest EIA weekly gas snapshot, and {obs} approved reader observations. Coverage is a starting set, not a complete record. Help us fill gaps.</p>
        <h2>Data &amp; feeds</h2>
        <p>Every app and membership has an Atom feed, each category has one (<a href={withBase("/subscriptions/feed.xml")}>subscriptions</a>, <a href={withBase("/memberships/feed.xml")}>memberships</a>), and there&apos;s an <a href={withBase("/feed.xml")}>all-changes feed</a>. Email alerts are not available on this static copy; the feeds are listed on the <Link href="/alerts">alerts page</Link>.</p>
      </div>
    </>
  );
}
