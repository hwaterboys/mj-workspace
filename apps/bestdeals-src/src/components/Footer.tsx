import Link from "next/link";
import { categories } from "@/lib/taxonomy";
import { EmailAlertsNotice } from "./EmailAlertsNotice";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo inverted />
          <p className="mt-4 max-w-md text-sm text-paper/70 leading-relaxed">
            A daily desk for cruises, travel, tech, cars, and everyday stores.
            Listings on this preview are clearly marked sample data until live
            retailer feeds are connected.
          </p>
          <p className="mt-3 max-w-md text-sm text-paper/70">
            We may earn a commission from links on this site.{" "}
            <Link href="/disclosure" className="underline hover:text-gold-bright">
              Advertising disclosure
            </Link>
            .
          </p>
          <div className="mt-6 max-w-md">
            <EmailAlertsNotice />
          </div>
        </div>
        <div>
          <h2 className="font-display text-lg">Browse</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-paper/75">
            <li>
              <Link href="/deals" className="hover:text-gold-bright">
                All deals
              </Link>
            </li>
            <li>
              <Link href="/discounts" className="hover:text-gold-bright">
                Senior, military &amp; student
              </Link>
            </li>
            {categories.slice(0, 8).map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.id}`} className="hover:text-gold-bright">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-lg">The desk</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-paper/75">
            <li>
              <Link href="/about" className="hover:text-gold-bright">
                About &amp; how it works
              </Link>
            </li>
            <li>
              <Link href="/disclosure" className="hover:text-gold-bright">
                Advertising disclosure
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-gold-bright">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-gold-bright">
                Terms of use
              </Link>
            </li>
            {categories.slice(8).map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.id}`} className="hover:text-gold-bright">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-paper/50 flex flex-col sm:flex-row gap-2 sm:gap-4 items-center justify-center">
        <span>© {new Date().getFullYear()} Best Deals. Sample / demonstration content only.</span>
        <span className="hidden sm:inline" aria-hidden>
          ·
        </span>
        <span className="flex gap-3">
          <Link href="/disclosure" className="hover:text-gold-bright">
            Disclosure
          </Link>
          <Link href="/privacy" className="hover:text-gold-bright">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-gold-bright">
            Terms
          </Link>
          <a href="/" className="hover:text-gold-bright">
            MJ Workspace
          </a>
        </span>
      </div>
    </footer>
  );
}
