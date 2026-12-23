import Link from "next/link";
import { notFound } from "next/navigation";
import { AffiliateNote, Price, SampleNotice } from "@/components/deals/DealParts";
import Countdown from "@/components/deals/Countdown";
import { outboundUrl } from "@/lib/deals/affiliates";
import { getDealBySlug, isExpired, readDeals } from "@/lib/deals/deals";
import { audienceLabels, categoryMap, formatMoney, percentOff, storeMap } from "@/lib/deals/taxonomy";
import { withBase } from "@/lib/paths";

export const dynamicParams = false;
export function generateStaticParams() {
  return readDeals().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = getDealBySlug(slug);
  return d ? { title: `${d.title} (sample)`, description: `${d.description} This is example data, not a live promotion.`, robots: { index: false } } : { title: "Deal" };
}

export default async function DealPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const deal = getDealBySlug(slug);
  if (!deal) notFound();
  const store = storeMap[deal.storeId];
  const cat = categoryMap[deal.categoryId];
  const pct = percentOff(deal.originalPrice, deal.dealPrice);
  const expired = isExpired(deal);
  return (
    <>
      <div className="page-head"><div className="wrap">
        <p className="crumbs"><Link href="/deals">Deals</Link> / <Link href={`/deals/category/${cat.id}`}>{cat.name}</Link></p>
        <h1>{deal.title}</h1>
        <p className="muted">{store?.name ?? deal.storeId} · {cat.name}</p>
      </div></div>
      <div className="wrap deals-wrap">
        <SampleNotice />
        <div className="deal-detail">
          <div className="card deal-detail-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase(deal.image)} alt="" width={1200} height={800} />
          </div>
          <div className="card stack">
            <p style={{ margin: 0 }}>
              <span className="badge badge-sample">Sample</span>{" "}
              {pct != null && pct > 0 && <span className="badge badge-off">{pct}% off</span>}{" "}
              {deal.audiences?.map((a) => <span key={a} className="chip">{audienceLabels[a]}</span>)}
            </p>
            <Price deal={deal} large />
            {deal.originalPrice != null && deal.dealPrice != null && deal.dealPrice < deal.originalPrice && (
              <p className="muted small" style={{ margin: 0 }}>Example savings of {formatMoney(deal.originalPrice - deal.dealPrice, deal.currency)}</p>
            )}
            <p>{deal.description}</p>
            <p className="small muted" style={{ margin: 0 }}><Countdown expiresAt={deal.expiresAt} /></p>
            <div className="deal-actions">
              {expired ? <span className="muted">This sample deal has expired</span> : (
                <a className="btn" href={outboundUrl(deal)} target="_blank" rel="nofollow sponsored noopener noreferrer">Continue to {store?.name ?? "the store"} ↗</a>
              )}
              <Link className="btn secondary" href={`/deals/category/${cat.id}`}>More {cat.name.toLowerCase()}</Link>
            </div>
            {!expired && <AffiliateNote />}
            <p className="small muted" style={{ margin: 0 }}>
              This listing is demonstration data, not a live merchant offer. The button opens {store?.name ?? "the store"}&apos;s own website, where the real price may differ. Always confirm on the merchant&apos;s site.
              Want a heads-up when prices change? <Link href="/alerts">Set up alerts</Link>.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
