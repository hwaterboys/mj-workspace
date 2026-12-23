import Link from "next/link";
import SectionTabs from "@/components/SectionTabs";
export const metadata = { title: "Submit a price you saw" };

export default function Submit() {
  return (
    <>
      <SectionTabs current="price-discrimination" />
      <div className="page-head"><div className="wrap">
        <p className="crumbs"><Link href="/price-discrimination">Price discrimination</Link> / Submit</p>
        <h1>Submit a price you saw</h1>
        <p className="muted">Reader price submissions need a server and moderation, so the form is turned off on this static copy.</p>
      </div></div>
      <div className="wrap" style={{ maxWidth: 820, padding: "28px 20px 56px" }}>
        <div className="card">
          <p style={{ margin: 0 }}>Nothing on this page submits a price. Published studies and the EIA gasoline snapshot are still on the <Link href="/price-discrimination">price differences</Link> page.</p>
        </div>
      </div>
    </>
  );
}
