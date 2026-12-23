import type { Metadata } from "next";
import Link from "next/link";
import { Placeholder } from "@/components/AffiliateDisclosure";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Advertising disclosure",
  description:
    "How Best Deals discloses affiliate relationships and advertising on this site.",
  path: "/disclosure",
});

export default function DisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        Legal
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2">
        Advertising disclosure
      </h1>
      <p className="mt-3 text-sm text-ink-soft">
        Effective date: <Placeholder>[EFFECTIVE DATE]</Placeholder>. Operator:{" "}
        <Placeholder>[BUSINESS NAME]</Placeholder>.
      </p>
      <div className="mt-8 space-y-5 text-[17px] leading-relaxed">
        <p>
          <strong>
            We may earn a commission if you click a deal link on this site and
            buy something, at no extra cost to you.
          </strong>{" "}
          That commission is a material connection under the FTC’s Endorsement
          Guides, so we disclose it clearly here and next to outbound “See
          deal” buttons.
        </p>
        <p>
          Links to retailers, travel brands, marketplaces, and other merchants
          may be affiliate links (including Amazon Associates, Walmart /
          Impact, CJ, Rakuten Advertising, Awin, and similar programs once
          those accounts are approved). Affiliate links may include tracking
          parameters. Clicking one does not increase the price you pay.
        </p>
        <p>
          Editorial listings on this preview are currently{" "}
          <strong>sample / example data</strong>, not live merchant offers.
          When live deals are published, we will still mark advertising
          relationships clearly. We do not promise that every price, coupon, or
          expiration is complete or still available; always confirm the offer
          on the merchant’s site.
        </p>
        <p>
          Some links may also be ordinary (non-paid) references. The
          disclosure next to a button applies whenever that link can earn a
          commission.
        </p>
        <p>
          Questions about this disclosure can be sent to{" "}
          <Placeholder>[CONTACT EMAIL]</Placeholder>. This page is a template
          and should be reviewed by a lawyer before a public launch. See also
          our{" "}
          <Link href="/privacy" className="underline hover:text-gold">
            privacy policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="underline hover:text-gold">
            terms of use
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
