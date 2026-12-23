import Link from "next/link";
import HistorySection from "@/components/HistorySection";
import SectionTabs from "@/components/SectionTabs";
import { getSection } from "@/lib/sections";
import { FEATURED_STAT } from "@/lib/stat";
export const metadata = { title: "Subscriptions", description: "Subscription price hikes, new paywalls and features moved to premium, with a year-by-year history per app.", alternates: { types: { "application/atom+xml": [{ url: "/subscriptions/feed.xml", title: "Subscriptions" }] } } };

export default function Page() {
  const s = getSection("subscriptions")!;
  const hero = (
    <>
      <SectionTabs current={s.slug} />
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Category · Subscriptions</p>
            <h1>Subscription price creep, on the record.</h1>
            <p className="lead">Price hikes, new paywalls, and features that slide behind a premium tier. Every change has a date, a before-and-after, and a link to its source.</p>
            <div className="hero-actions">
              <a href="#feed" className="btn">Browse by app</a>
              <Link href="/alerts?app=section:subscriptions" className="btn ghost">Follow subscriptions</Link>
            </div>
          </div>
          <figure className="stat-card" aria-labelledby="stat-cap">
            <div className="fig" aria-hidden="true">{FEATURED_STAT.figure}</div>
            <blockquote id="stat-cap">{FEATURED_STAT.headline}</blockquote>
            <figcaption className="attr">Source: <a href={FEATURED_STAT.url} target="_blank" rel="noopener noreferrer">{FEATURED_STAT.sourceName}</a>. {FEATURED_STAT.precise}</figcaption>
          </figure>
        </div>
      </section>
    </>
  );
  return <HistorySection section={s} hero={hero} />;
}
