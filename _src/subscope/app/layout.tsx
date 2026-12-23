import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_URL, withBase } from "@/lib/paths";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "SubScope — price hikes, cheaper prescriptions and deals in one place", template: "%s · SubScope" },
  description: "A public, sourced tracker of subscription and membership price hikes, new paywalls, and the same item priced differently by location.",
  alternates: { types: { "application/atom+xml": [{ url: "/feed.xml", title: "SubScope — all changes" }] } },
};
export const viewport: Viewport = { themeColor: "#10233f", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <div className="hub-bar">
          <div className="wrap hub-bar-inner">
            <a href="/">MJ Workspace</a>
            <span>Subscription Hike Tracker</span>
          </div>
        </div>
        <header className="site-header">
          <div className="wrap nav">
            <Link href="/" className="logo" aria-label="SubScope home">
              <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><circle cx="14" cy="14" r="10" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M21.5 21.5 29 29" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"/><path d="M9 17l3-3 2.5 2.5L19 11" fill="none" stroke="#ff6b4a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span>Sub<b>Scope</b></span>
            </Link>
            <nav aria-label="Main">
              <ul>
                <li><Link href="/subscriptions">Subscriptions</Link></li>
                <li><Link href="/memberships">Memberships</Link></li>
                <li><Link href="/price-discrimination">Price differences</Link></li>
                <li><Link href="/tradeoff">TradeOff</Link></li>
                <li><Link href="/deals">Deals</Link></li>
                <li><Link href="/alerts">Alerts</Link></li>
                <li><Link href="/report">Report</Link></li>
                <li><Link href="/about">Methodology</Link></li>
              </ul>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap foot">
            <p><b>SubScope</b> is a public record of quiet price creep across subscriptions, memberships and local prices. Every entry links to its source.</p>
            <p className="muted small">
              <a href={withBase("/feed.xml")}>Atom feed</a> · <Link href="/apps">Everything we track</Link> · <Link href="/price-discrimination/submit">Submit a price</Link> · <Link href="/tradeoff">TradeOff</Link> · <Link href="/deals">Deals</Link> · <Link href="/about">How we verify</Link> · <Link href="/report">Report a change</Link>
            </p>
            <p className="muted small">
              <Link href="/disclosure">Advertising disclosure</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
            </p>
            <p className="muted small">Prices are US list prices unless noted, as reported at the time of the change. Not affiliated with any service listed.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
