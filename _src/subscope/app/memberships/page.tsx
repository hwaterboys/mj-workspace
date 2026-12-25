import Link from "next/link";
import HistorySection from "@/components/HistorySection";
import SectionTabs from "@/components/SectionTabs";
import { getSection } from "@/lib/sections";
export const metadata = { title: "Memberships", description: "Warehouse club, retail and gym membership fee increases by year, with sources.", alternates: { types: { "application/atom+xml": [{ url: "/memberships/feed.xml", title: "Memberships" }] } } };

export default function Page() {
  const s = getSection("memberships")!;
  const hero = (
    <>
      <SectionTabs current={s.slug} />
      <section className="hero hero-slim">
        <div className="wrap">
          <p className="eyebrow">Category · Memberships</p>
          <h1>What your memberships cost, year by year.</h1>
          <p className="lead">Warehouse clubs, retail memberships and gyms. Fee increases come rarely, but they add up, and they hit everyone at renewal. Each entry links to the company&apos;s announcement or a major news report.</p>
          <div className="hero-actions">
            <a href="#feed" className="btn">Browse memberships</a>
            <Link href="/alerts?app=section:memberships" className="btn ghost">Follow memberships</Link>
          </div>
          <p className="small" style={{ color: "#c9d3e3", marginTop: 16 }}>Still checking: Walmart+ (no price change since its 2020 launch at $98/yr, per <a href="https://corporate.walmart.com/news/2025/09/01/walmart-plus-celebrates-5th-anniversary-with-expanded-video-streaming-choices" style={{ color: "#fff" }}>Walmart</a>), Target Circle 360, AAA (prices vary by regional club) and theme-park annual passes. We only add a change once it&apos;s sourced.</p>
        </div>
      </section>
    </>
  );
  return <HistorySection section={s} hero={hero} />;
}
