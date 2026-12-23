"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Deal } from "@/lib/types";
import { outboundUrl } from "@/lib/affiliates";
import { isExpired, rollForwardSampleExpiry } from "@/lib/deals";
import { assetUrl } from "@/lib/site";
import { audienceLabels, formatMoney, percentOff, storeMap } from "@/lib/taxonomy";
import { AffiliateDisclosure } from "./AffiliateDisclosure";
import { Countdown } from "./Countdown";

function useLiveDeal(deal: Deal): Deal {
  const [live, setLive] = useState(deal);
  useEffect(() => {
    setLive(rollForwardSampleExpiry(deal));
  }, [deal]);
  return live;
}

export function DealCard({
  deal,
  featured = false,
  titleAs = "h3",
}: {
  deal: Deal;
  featured?: boolean;
  titleAs?: "h2" | "h3";
}) {
  const live = useLiveDeal(deal);
  const TitleTag = titleAs;
  const store = storeMap[live.storeId];
  const pct = percentOff(live.originalPrice, live.dealPrice);
  const href = `/deal/${live.slug}`;
  const go = outboundUrl(live);
  const expired = isExpired(live);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-[0_1px_0_rgba(22,19,14,0.04)] transition hover:-translate-y-0.5 hover:shadow-md ${
        featured ? "md:flex-row md:min-h-[22rem]" : ""
      }`}
    >
      <Link
        href={href}
        className={`relative block overflow-hidden bg-paper-2 aspect-[3/2] ${
          featured ? "md:w-[54%] md:min-h-full md:aspect-auto" : ""
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetUrl(live.image)}
          alt=""
          width={1200}
          height={800}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] ${
            featured ? "md:absolute md:inset-0" : ""
          }`}
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-sample text-paper text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5">
            Sample
          </span>
          {pct != null && pct > 0 && (
            <span className="rounded-full bg-forest text-paper text-[11px] font-semibold px-2 py-0.5">
              {pct}% off
            </span>
          )}
        </div>
      </Link>
      <div className={`flex flex-1 flex-col p-4 sm:p-5 ${featured ? "md:p-8 md:justify-center" : ""}`}>
        <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider text-ink-soft">
          <span>{store?.name ?? live.storeId}</span>
          {live.audiences?.map((a) => (
            <span key={a} className="rounded-full bg-paper-2 px-2 py-0.5 text-[10px] tracking-wide">
              {audienceLabels[a]}
            </span>
          ))}
        </div>
        <TitleTag className={`mt-1.5 font-display leading-tight ${featured ? "text-3xl sm:text-4xl" : "text-lg"}`}>
          <Link href={href} className="hover:text-gold">
            {live.title}
          </Link>
        </TitleTag>
        <p className={`mt-2 text-ink-soft ${featured ? "text-base max-w-prose" : "text-sm line-clamp-2"}`}>
          {live.description}
        </p>
        <div className={`mt-4 flex flex-wrap items-end gap-x-3 gap-y-1 ${featured ? "text-2xl" : ""}`}>
          <Price deal={live} large={featured} />
        </div>
        <div className="mt-3 text-sm text-ink-soft">
          <Countdown expiresAt={live.expiresAt} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {expired ? (
            <span className="inline-flex items-center rounded-full bg-paper-2 px-4 py-2 text-sm text-ink-soft">
              This sample deal has expired
            </span>
          ) : (
            <a
              href={go}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-forest"
            >
              See deal
              <span className="ml-1.5 text-gold-bright" aria-hidden>
                ↗
              </span>
            </a>
          )}
          <Link
            href={href}
            className="inline-flex items-center rounded-full border border-line px-4 py-2 text-sm hover:bg-paper-2"
          >
            Details
          </Link>
        </div>
        {!expired && (
          <AffiliateDisclosure compact className="mt-3" />
        )}
      </div>
    </article>
  );
}

export function Price({ deal, large = false }: { deal: Deal; large?: boolean }) {
  if (deal.priceLabel && deal.dealPrice == null && deal.originalPrice == null) {
    return (
      <div>
        <div className={`font-display text-forest ${large ? "text-4xl" : "text-2xl"}`}>
          {deal.priceLabel}
        </div>
        <div className="text-xs text-sample uppercase tracking-wide">Example offer</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className={`font-display text-forest ${large ? "text-4xl" : "text-2xl"}`}>
          {deal.priceLabel && deal.dealPrice == null
            ? deal.priceLabel
            : formatMoney(deal.dealPrice, deal.currency)}
        </span>
        {deal.originalPrice != null && deal.dealPrice != null && deal.dealPrice < deal.originalPrice && (
          <span className={`text-ink-soft line-through ${large ? "text-xl" : "text-sm"}`}>
            {formatMoney(deal.originalPrice, deal.currency)}
          </span>
        )}
      </div>
      {deal.priceLabel && deal.dealPrice != null && (
        <div className="text-xs text-ink-soft mt-0.5">{deal.priceLabel}</div>
      )}
      <div className="text-xs text-sample uppercase tracking-wide mt-0.5">Example price</div>
    </div>
  );
}
