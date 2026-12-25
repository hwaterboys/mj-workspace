import type { Metadata } from "next";
import Link from "next/link";
import { Placeholder } from "@/components/AffiliateDisclosure";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Terms of use",
  description: "Terms that govern your use of the Best Deals website.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        Legal
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2">Terms of use</h1>
      <p className="mt-3 text-sm text-ink-soft">
        Effective date: <Placeholder>[EFFECTIVE DATE]</Placeholder>. This
        template should be reviewed by a lawyer before a public launch.
      </p>
      <div className="mt-8 space-y-5 text-[17px] leading-relaxed">
        <p>
          These terms govern your use of the Best Deals website operated by{" "}
          <Placeholder>[BUSINESS NAME]</Placeholder>,{" "}
          <Placeholder>[MAILING ADDRESS]</Placeholder>. Contact:{" "}
          <Placeholder>[CONTACT EMAIL]</Placeholder>. By using the site, you
          agree to these terms and to our{" "}
          <Link href="/privacy" className="underline hover:text-gold">
            privacy policy
          </Link>
          .
        </p>

        <h2 className="font-display text-2xl pt-2">The service</h2>
        <p>
          Best Deals publishes deal listings, related pages, and optional
          email alerts. Listings on this preview are sample / example data
          unless we clearly say otherwise. We do not guarantee that any price,
          discount, inventory, or expiration is accurate, complete, or still
          available. Offers are fulfilled by third-party merchants, not by us.
          Confirm every offer on the merchant’s site before you buy.
        </p>

        <h2 className="font-display text-2xl pt-2">Affiliate links</h2>
        <p>
          Some links are affiliate links. We may earn a commission if you
          click and purchase, at no extra cost to you. Details are in our{" "}
          <Link href="/disclosure" className="underline hover:text-gold">
            advertising disclosure
          </Link>
          .
        </p>

        <h2 className="font-display text-2xl pt-2">Accounts and signups</h2>
        <p>
          This preview does not offer accounts or email signup. You may not
          use the site to send spam, scrape the catalog in a way that burdens
          the host, or interfere with security.
        </p>

        <h2 className="font-display text-2xl pt-2">Intellectual property</h2>
        <p>
          The Best Deals name, design, and original site content belong to{" "}
          <Placeholder>[BUSINESS NAME]</Placeholder> or its licensors.
          Merchant names, logos, and product descriptions belong to their
          owners. You may not copy the site for a competing service without
          permission.
        </p>

        <h2 className="font-display text-2xl pt-2">Disclaimers</h2>
        <p>
          The site is provided “as is.” To the fullest extent allowed by law,
          we disclaim warranties of accuracy, merchantability, fitness for a
          particular purpose, and non-infringement. We are not a party to your
          purchase from a merchant and are not responsible for merchant
          shipping, returns, warranties, or billing. Our liability for claims
          arising out of the site is limited to the greater of ten dollars or
          the amount you paid us (if any) in the prior three months, except
          where the law does not allow that limit.
        </p>

        <h2 className="font-display text-2xl pt-2">Changes and law</h2>
        <p>
          We may update these terms and will post a new effective date when we
          do. The site is operated from the United States. These terms are
          governed by the laws of the state specified in{" "}
          <Placeholder>[MAILING ADDRESS]</Placeholder>, without regard to
          conflict-of-law rules, unless a mandatory consumer law in your
          jurisdiction says otherwise.
        </p>
      </div>
    </div>
  );
}
