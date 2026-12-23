import Link from "next/link";
import Placeholder from "@/components/Placeholder";

export const metadata = { title: "Privacy policy", description: "How SubScope handles email signups, reports, submitted prices, TradeOff lookups and server logs." };

export default function Privacy() {
  return (
    <>
      <div className="page-head"><div className="wrap">
        <p className="crumbs">Legal</p>
        <h1>Privacy policy</h1>
        <p className="muted">Effective date: <Placeholder>[EFFECTIVE DATE]</Placeholder>. This template should be reviewed by a lawyer before a public launch. It does not create a finished compliance program by itself.</p>
      </div></div>
      <div className="wrap legal">
        <p>This policy explains how <Placeholder>[BUSINESS NAME]</Placeholder> (&ldquo;SubScope,&rdquo; &ldquo;we,&rdquo; &ldquo;us&rdquo;) handles information on this website, which includes the price-hike tracker, TradeOff and Deals. Contact us at <Placeholder>[CONTACT EMAIL]</Placeholder> or <Placeholder>[MAILING ADDRESS]</Placeholder>.</p>

        <h2>Information we collect</h2>
        <ul>
          <li><b>Email alerts.</b> If you sign up for alerts we store your email address, what you asked to follow (everything, a category or one company), a private token used for confirmation and unsubscribe links, whether you confirmed, and the time. If an email provider is connected, new signups stay unconfirmed until you click the confirmation link.</li>
          <li><b>Reports and submitted prices.</b> If you report a price change or submit a price you saw, we store what you type: company, prices, dates, ZIP code, store or station, links you provide, and your email address if you choose to give one. Reports are reviewed before anything is published. We never publish your email address.</li>
          <li><b>TradeOff.</b> The drug name you type is sent from our server to public services (the U.S. National Library of Medicine&apos;s RxNorm/RxClass, openFDA and Mark Cuban Cost Plus Drug Co.&apos;s public price API) to look up names and prices. The assistance finder uses your household size, income, insurance type, state and age answer only to build the page you see. We do not save drug names or assistance answers in our database, and they are not tied to your email address. Because the form uses the page address, they may appear in your browser history and in standard server logs.</li>
          <li><b>Deals.</b> Browsing, searching and filtering deals stores nothing about you. Outbound merchant links may let the merchant or affiliate network record the click.</li>
          <li><b>Security data.</b> To limit spam we keep a short-lived counter tied to your IP address (and, for alerts, the email address typed) for about a day, and forms carry a signed, time-stamped token. If Cloudflare Turnstile is enabled, a verification token is checked with Cloudflare.</li>
          <li><b>Server logs.</b> Our hosting provider and servers may log ordinary technical data such as IP address, browser type and pages requested, for security and troubleshooting.</li>
        </ul>

        <h2>Cookies</h2>
        <p>We do not set advertising or analytics cookies. The private admin area uses HTTP authentication that only site operators use. If we add analytics, advertising or similar tools, we will update this policy and, where required, ask for consent first.</p>

        <h2>How we use information</h2>
        <p>We use alert signups to send the messages you asked for after you confirm, and to run the list (confirmation and unsubscribe). We use reports and submitted prices to check and publish accurate entries. We use technical data to keep the site working and prevent abuse. We use affiliate link parameters so merchants and networks can credit a purchase to this site; those networks have their own privacy policies.</p>

        <h2>Email and CAN-SPAM</h2>
        <p>Commercial messages will identify <Placeholder>[BUSINESS NAME]</Placeholder> as the sender, include a working one-click unsubscribe link, and include our valid postal address: <Placeholder>[MAILING ADDRESS]</Placeholder>. We honor opt-outs promptly. Transactional messages such as a confirmation are used only to complete the request you made.</p>

        <h2>Sharing</h2>
        <p>We do not sell your email address. We may share information with service providers who help us host the site, send email or stop spam (for example an email provider, our hosting provider and Cloudflare Turnstile), with the public services named above when you use TradeOff, with professional advisers, or if required by law.</p>

        <h2>Retention and your choices</h2>
        <p>Alert records are kept until you unsubscribe or ask us to delete them, unless we must keep a limited record of the request. Reports are kept as part of our moderation records; ask us if you want yours deleted. To access, correct or delete your information, or to unsubscribe, use the unsubscribe link in any alert or email <Placeholder>[CONTACT EMAIL]</Placeholder>. Depending on where you live you may have additional privacy rights under state privacy laws or the GDPR; contact us to use them.</p>

        <h2>Children</h2>
        <p>This site is not directed at children under 13, and we do not knowingly collect their personal information.</p>

        <p>Related pages: <Link href="/disclosure">advertising disclosure</Link> and <Link href="/terms">terms of use</Link>.</p>
      </div>
    </>
  );
}
