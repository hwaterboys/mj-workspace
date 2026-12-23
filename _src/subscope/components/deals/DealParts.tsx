import Link from "next/link";
import type { Deal } from "@/lib/deals/types";
import { outboundUrl } from "@/lib/deals/affiliates";
import { isExpired } from "@/lib/deals/deals";
import { audienceLabels, formatMoney, percentOff, storeMap } from "@/lib/deals/taxonomy";
import Countdown from "./Countdown";
import { withBase } from "@/lib/paths";

export function SampleNotice() {
  return (
    <p className="notice warn deal-sample" role="note">
      <b>Sample data.</b> Every deal, price and expiry on this page is an <b>example</b> used to show how the section will work.
      None of them is a live offer, and the &ldquo;See deal&rdquo; buttons only open the store&apos;s own website.
    </p>
  );
}

export function AffiliateNote({ compact = false }: { compact?: boolean }) {
  return (
    <p className={`affnote ${compact ? "small" : ""}`}>
      We may earn a commission if you buy through this link, at no extra cost to you. <Link href="/disclosure">Advertising disclosure</Link>.
    </p>
  );
}

export function Price({ deal, large = false }: { deal: Deal; large?: boolean }) {
  const main = deal.priceLabel && deal.dealPrice == null ? deal.priceLabel : formatMoney(deal.dealPrice, deal.currency);
  const was = deal.originalPrice != null && deal.dealPrice != null && deal.dealPrice < deal.originalPrice ? formatMoney(deal.originalPrice, deal.currency) : null;
  return (
    <div className="dprice">
      <span className={`dprice-now ${large ? "lg" : ""}`}>{main}</span>
      {was && <span className="dprice-was">{was}</span>}
      {deal.priceLabel && deal.dealPrice != null && <div className="small muted">{deal.priceLabel}</div>}
      <div className="dprice-ex">Example price</div>
    </div>
  );
}

export function DealCard({ deal, h = "h3" }: { deal: Deal; h?: "h2" | "h3" }) {
  const T = h;
  const store = storeMap[deal.storeId];
  const pct = percentOff(deal.originalPrice, deal.dealPrice);
  const href = `/deals/item/${deal.slug}`;
  const expired = isExpired(deal);
  return (
    <article className="card deal-card">
      <Link href={href} className="deal-img" aria-label={`Details: ${deal.title}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase(deal.image)} alt="" width={600} height={400} loading="lazy" />
        <span className="deal-badges">
          <span className="badge badge-sample">Sample</span>
          {pct != null && pct > 0 && <span className="badge badge-off">{pct}% off</span>}
        </span>
      </Link>
      <div className="deal-body">
        <p className="deal-meta">
          <span>{store?.name ?? deal.storeId}</span>
          {deal.audiences?.map((a) => <span key={a} className="chip">{audienceLabels[a]}</span>)}
        </p>
        <T className="deal-title"><Link href={href}>{deal.title}</Link></T>
        <p className="deal-desc">{deal.description}</p>
        <Price deal={deal} />
        <p className="small muted" style={{ margin: "6px 0 0" }}><Countdown expiresAt={deal.expiresAt} /></p>
        <div className="deal-actions">
          {expired ? (
            <span className="muted">This sample deal has expired</span>
          ) : (
            <a className="btn" href={outboundUrl(deal)} target="_blank" rel="nofollow sponsored noopener noreferrer">See deal ↗</a>
          )}
          <Link className="btn secondary" href={href}>Details</Link>
        </div>
        {!expired && <AffiliateNote compact />}
      </div>
    </article>
  );
}
