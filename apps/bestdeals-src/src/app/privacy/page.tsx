import type { Metadata } from "next";
import Link from "next/link";
import { Placeholder } from "@/components/AffiliateDisclosure";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy policy",
  description:
    "How Best Deals handles information on this static preview, including the current pause on email signups.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        Legal
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mt-2">Privacy policy</h1>
      <p className="mt-3 text-sm text-ink-soft">
        Effective date: <Placeholder>[EFFECTIVE DATE]</Placeholder>. This
        template should be reviewed by a lawyer before a public launch. It does
        not create a finished compliance program by itself.
      </p>
      <div className="mt-8 space-y-5 text-[17px] leading-relaxed">
        <p>
          This policy describes how <Placeholder>[BUSINESS NAME]</Placeholder>{" "}
          (“Best Deals,” “we,” “us”) handles information on this website. You
          can reach us at <Placeholder>[CONTACT EMAIL]</Placeholder> or{" "}
          <Placeholder>[MAILING ADDRESS]</Placeholder>.
        </p>

        <h2 className="font-display text-2xl pt-2">Information we collect</h2>
        <p>
          This static preview does not offer newsletter or price-drop signup
          forms, and it does not collect email addresses. If those alerts open
          later, this policy will be updated before any address is stored.
        </p>
        <p>
          We do not currently set advertising or analytics cookies. If we later
          add analytics, advertising, or similar tools, we will update this
          policy and, where required, provide a cookie or consent notice before
          those optional cookies are used.
        </p>
        <p>
          Servers and our hosting provider may collect ordinary technical
          data such as IP address, browser type, and pages requested, in
          logs used for security, rate limiting, and troubleshooting.
        </p>

        <h2 className="font-display text-2xl pt-2">How we use information</h2>
        <p>
          We use technical data to keep the site working, prevent abuse, and
          understand aggregate traffic once analytics are added. We use
          affiliate link parameters so merchants and networks can attribute a
          purchase to this site; those networks have their own privacy
          policies. If email alerts open later, signup addresses would be used
          only to send the messages you asked for and to administer that list.
        </p>

        <h2 className="font-display text-2xl pt-2">Email and CAN-SPAM</h2>
        <p>
          We will not send marketing email until an email provider is
          connected. When we do, commercial messages will identify{" "}
          <Placeholder>[BUSINESS NAME]</Placeholder> as the sender, include a
          working way to unsubscribe, and include our valid physical postal
          address: <Placeholder>[MAILING ADDRESS]</Placeholder>. We will honor
          opt-out requests promptly. Transactional mail (such as a
          confirmation or unsubscribe receipt) is used only to complete the
          request you made.
        </p>

        <h2 className="font-display text-2xl pt-2">Sharing</h2>
        <p>
          We do not sell personal information. We may share information with
          service providers who help us host the site, with professional
          advisers, or if required by law. Outbound affiliate links may send
          the merchant or network a record of the click.
        </p>

        <h2 className="font-display text-2xl pt-2">Retention and choices</h2>
        <p>
          This preview does not keep a mailing list. To ask about information
          related to your visit, email{" "}
          <Placeholder>[CONTACT EMAIL]</Placeholder>. Depending on where you
          live, you may have additional privacy rights under laws such as
          state privacy statutes or the GDPR; contact us to exercise them.
        </p>

        <h2 className="font-display text-2xl pt-2">Children</h2>
        <p>
          This site is not directed at children under 13, and we do not
          knowingly collect their personal information.
        </p>

        <p>
          Related pages:{" "}
          <Link href="/disclosure" className="underline hover:text-gold">
            advertising disclosure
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
