"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DealCard } from "@/components/DealCard";
import { EmailAlertsNotice } from "@/components/EmailAlertsNotice";
import {
  activeDeals,
  featuredDeal,
  rollForwardSampleExpiry,
  sortDeals,
  topDealPerCategory,
} from "@/lib/deals";
import { assetUrl } from "@/lib/site";
import { categories, formatMoney, percentOff, storeMap } from "@/lib/taxonomy";
import type { Deal } from "@/lib/types";

export function HomeDesk({ deals }: { deals: Deal[] }) {
  const [liveDeals, setLiveDeals] = useState(deals);

  useEffect(() => {
    setLiveDeals(activeDeals(deals.map((deal) => rollForwardSampleExpiry(deal))));
  }, [deals]);

  const featured = featuredDeal(liveDeals);
  const top = topDealPerCategory(liveDeals);
  const rest = useMemo(
    () =>
      sortDeals(
        liveDeals.filter((d) => d.id !== featured?.id),
        "ending",
      ),
    [liveDeals, featured?.id],
  );

  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
              Daily desk
            </p>
            <h1 className="font-display text-4xl sm:text-6xl leading-[0.95] mt-2 max-w-3xl">
              The best deal of the day, plus a desk of sample finds.
            </h1>
          </div>
          <p className="max-w-sm text-ink-soft text-sm leading-relaxed">
            Cruises, travel, tech, cars, Amazon, Walmart, and the rest of the
            aisles — clearly labeled example offers until live feeds are
            plugged in.
          </p>
        </div>
        {featured && <DealCard deal={featured} featured titleAs="h2" />}
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-3xl">Top deal in each aisle</h2>
          <Link href="/deals" className="text-sm font-medium hover:text-gold whitespace-nowrap shrink-0">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {categories.map((cat) => {
            const deal = top[cat.id];
            const pct = deal
              ? percentOff(deal.originalPrice, deal.dealPrice)
              : null;
            return (
              <Link
                key={cat.id}
                href={deal ? `/deal/${deal.slug}` : `/category/${cat.id}`}
                className="rounded-2xl border border-line bg-card p-3 hover:border-gold transition group"
              >
                <p className="text-[11px] uppercase tracking-wider text-ink-soft">
                  {cat.name}
                </p>
                {deal ? (
                  <>
                    <div className="mt-2 overflow-hidden rounded-xl aspect-[4/3] bg-paper-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={assetUrl(deal.image)}
                        alt=""
                        className="h-full w-full object-cover group-hover:scale-[1.03] transition"
                      />
                    </div>
                    <p className="mt-2 text-sm font-medium leading-snug line-clamp-2">
                      {deal.title}
                    </p>
                    <p className="mt-1 text-sm text-forest font-semibold">
                      {deal.priceLabel && deal.dealPrice == null
                        ? deal.priceLabel
                        : formatMoney(deal.dealPrice, deal.currency)}
                      {pct ? (
                        <span className="ml-1 text-xs font-medium text-ink-soft">
                          {pct}% off
                        </span>
                      ) : null}
                    </p>
                    <p className="text-[11px] text-ink-soft">
                      {storeMap[deal.storeId]?.name}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-ink-soft">No sample deals yet</p>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-3xl">Today&apos;s deals</h2>
          <Link href="/deals?sort=ending" className="text-sm font-medium hover:text-gold whitespace-nowrap shrink-0">
            Sort &amp; filter →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rest.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-16">
        <div className="rounded-3xl bg-ink text-paper px-6 py-10 sm:px-10 sm:py-12 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold-bright">
              Stay in the loop
            </p>
            <h2 className="font-display text-3xl sm:text-4xl mt-2">
              A daily note when the desk is live.
            </h2>
            <p className="mt-3 text-paper/70 text-sm max-w-md">
              Email alerts are not open on this static preview. No addresses
              are collected.
            </p>
          </div>
          <EmailAlertsNotice />
        </div>
      </section>
    </div>
  );
}
