import Link from "next/link";
import Placeholder from "@/components/Placeholder";

export const metadata = { title: "Advertising disclosure", description: "How SubScope discloses affiliate links and commissions." };

export default function Disclosure() {
  return (
    <>
      <div className="page-head"><div className="wrap">
        <p className="crumbs">Legal</p>
        <h1>Advertising disclosure</h1>
        <p className="muted">Effective date: <Placeholder>[EFFECTIVE DATE]</Placeholder>. Operator: <Placeholder>[BUSINESS NAME]</Placeholder>.</p>
      </div></div>
      <div className="wrap legal">
        <p><b>We may earn a commission if you click a link in our Deals section and buy something, at no extra cost to you.</b> That commission is a material connection under the FTC&apos;s Endorsement Guides, so we say so here and next to every outbound deal button.</p>
        <h2>Where it applies</h2>
        <ul>
          <li><b>Deals:</b> links to retailers, travel brands, marketplaces and other merchants may be affiliate links, through programs such as Amazon Associates, Walmart, Rakuten Advertising, Impact, CJ or Awin once those accounts are approved. Affiliate links can carry tracking parameters. Clicking one does not raise the price you pay.</li>
          <li><b>Price hike tracker (Subscriptions, Memberships, Price differences):</b> we link to company announcements and news reports as sources. Those links are not paid and carry no commission.</li>
          <li><b>TradeOff:</b> links to GoodRx, SingleCare, Cost Plus Drugs, Amazon Pharmacy and other sites, and to government and nonprofit programs, are plain references. We do not earn a commission from them today. If that changes, we will disclose it next to those links.</li>
        </ul>
        <h2>Sample listings</h2>
        <p>Listings in the Deals section are currently <b>sample / example data</b>, clearly labeled, not live merchant offers. Their buttons open the store&apos;s own website. When we publish real deals we will still mark every advertising relationship, and we will not promise that a price, coupon or expiry is complete or still available. Always confirm an offer on the merchant&apos;s site.</p>
        <h2>Our editorial independence</h2>
        <p>Price-hike records are included because they are documented and sourced, not because a company paid or didn&apos;t pay. A commission relationship never changes what the tracker records.</p>
        <h2>Questions</h2>
        <p>Write to <Placeholder>[CONTACT EMAIL]</Placeholder>. This page is a template and should be reviewed by a lawyer before a public launch. See also our <Link href="/privacy">privacy policy</Link> and <Link href="/terms">terms of use</Link>.</p>
      </div>
    </>
  );
}
