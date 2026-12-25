"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { Countdown } from "@/components/Countdown";
import { Price } from "@/components/DealCard";
import { EmailAlertsNotice } from "@/components/EmailAlertsNotice";
import { outboundUrl } from "@/lib/affiliates";
import { isExpired, rollForwardSampleExpiry } from "@/lib/deals";
import { assetUrl } from "@/lib/site";
import {
  audienceLabels,
  categoryMap,
  formatMoney,
  percentOff,
  storeMap,
} from "@/lib/taxonomy";
import type { Deal } from "@/lib/types";

export function DealDetail({ deal }: { deal: Deal }) {
  const [live, setLive] = useState(deal);

  useEffect(() => {
    setLive(rollForwardSampleExpiry(deal));
  }, [deal]);

  const store = storeMap[live.storeId];
  const cat = categoryMap[live.categoryId];
  const pct = percentOff(live.originalPrice, live.dealPrice);
  const go = outboundUrl(live);
  const expired = isExpired(live);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <nav className="text-sm text-ink-soft">
        <Link href="/" className="hover:text-gold">
          Home
        </Link>
        <span className="px-2">/</span>
        <Link href={`/category/${cat.id}`} className="hover:text-gold">
          {cat.name}
        </Link>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-line bg-paper-2 aspect-[3/2]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl(live.image)} alt="" className="h-full w-full object-cover" />
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-sample text-paper text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5">
              Sample
            </span>
            {pct != null && pct > 0 && (
              <span className="rounded-full bg-forest text-paper text-[11px] font-semibold px-2 py-0.5">
                {pct}% off
              </span>
            )}
            {live.audiences?.map((a) => (
              <span
                key={a}
                className="rounded-full bg-paper-2 px-2 py-0.5 text-[11px] uppercase tracking-wide"
              >
                {audienceLabels[a]}
              </span>
            ))}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl mt-3 leading-tight">
            {live.title}
          </h1>
          <p className="mt-3 text-ink-soft">
            <Link href={`/store/${store.id}`} className="underline hover:text-gold">
              {store?.name ?? live.storeId}
            </Link>
            <span className="px-2">·</span>
            <Link href={`/category/${cat.id}`} className="hover:text-gold">
              {cat.name}
            </Link>
          </p>
          <div className="mt-6">
            <Price deal={live} large />
            {live.originalPrice != null && live.dealPrice != null && (
              <p className="mt-1 text-sm text-ink-soft">
                Example savings of{" "}
                {formatMoney(live.originalPrice - live.dealPrice, live.currency)}
              </p>
            )}
          </div>
          <p className="mt-5 text-base leading-relaxed">{live.description}</p>
          <p className="mt-4 text-sm">
            <Countdown expiresAt={live.expiresAt} />
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {expired ? (
              <span className="inline-flex rounded-full bg-paper-2 px-5 py-3 text-sm">
                This sample deal has expired
              </span>
            ) : (
              <a
                href={go}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="inline-flex items-center rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-forest"
              >
                Continue to {store?.name ?? "the store"}
                <span className="ml-1.5 text-gold-bright">↗</span>
              </a>
            )}
          </div>
          {!expired && <AffiliateDisclosure className="mt-3 max-w-md" />}
          <p className="mt-3 text-xs text-ink-soft max-w-md">
            This listing is demonstration data, not a live merchant offer.
            Confirm the price and terms on the store site before you buy.
          </p>
          <div className="mt-8">
            <EmailAlertsNotice variant="price-drop" tone="light" />
          </div>
        </div>
      </div>
    </div>
  );
}
