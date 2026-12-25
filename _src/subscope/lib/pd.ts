import studiesJson from "@/data/studies.json";
import eiaJson from "@/data/eia-regular.json";
import { withBase } from "./paths";

export type Study = { id: string; topic: "retail" | "gas"; title: string; authors: string; publisher: string; date: string; url: string; findings: string[];
  examples?: { item: string; retailer: string; location: string; price: string; when: string }[] };
export type Observation = { id: number; kind: "retail" | "gas"; item: string; store: string; location: string | null; zip: string; price: number; unit: string;
  observed_date: string; evidence_url: string | null; notes: string | null; status: string; created_at: string; submitter_email: string | null };
export type EiaRow = { area: string; prev: number; latest: number };
export type Eia = { source: string; url: string; week: string; prevWeek: string; released: string | null; fetched: string; unit: string; rows: EiaRow[] };

export const studies = () => studiesJson as Study[];
export const eia = () => eiaJson as Eia;

/** Reader observations lived in SQLite on the server build. This static copy has none. */
export function observations(_kind: "retail" | "gas", _status = "approved"): Observation[] {
  return [];
}

/** Group approved observations: retail → item → locations; gas → brand + grade → stations sorted by ZIP. */
export function groupObservations(list: Observation[], kind: "retail" | "gas") {
  const key = (o: Observation) => (kind === "retail" ? `${o.item.trim().toLowerCase()}|${o.store.trim().toLowerCase()}` : `${o.store.trim().toLowerCase()}|${o.item.trim().toLowerCase()}`);
  const m = new Map<string, Observation[]>();
  for (const o of list) m.set(key(o), [...(m.get(key(o)) || []), o]);
  return [...m.values()].map((rows) => {
    const sorted = kind === "gas" ? [...rows].sort((a, b) => a.zip.localeCompare(b.zip) || a.price - b.price) : [...rows].sort((a, b) => a.price - b.price);
    const prices = rows.map((r) => r.price);
    const min = Math.min(...prices), max = Math.max(...prices);
    return { title: kind === "retail" ? rows[0].item : rows[0].store, sub: kind === "retail" ? rows[0].store : rows[0].item, rows: sorted, min, max,
      spreadPct: rows.length > 1 && min > 0 ? Math.round(((max - min) / min) * 1000) / 10 : null };
  }).sort((a, b) => b.rows.length - a.rows.length);
}

export type SourceRow = { name: string; url: string; what: string; verdict: "yes" | "maybe" | "no"; label: string; note: string };
export const RETAIL_SOURCES: SourceRow[] = [
  { name: "Published research and news investigations", url: "#studies", what: "Peer-reviewed studies and NBER papers that compared the same products across ZIP codes and stores.", verdict: "yes", label: "Used here",
    note: "Cited with links below. These are snapshots from each study's period, not current prices." },
  { name: "Reader observations (this site)", url: withBase("/price-discrimination/submit/"), what: "Prices people saw on a shelf, receipt or app, with store, ZIP and date.", verdict: "yes", label: "Used here",
    note: "Published only after moderation. A receipt or photo link is encouraged." },
  { name: "Walmart Affiliate API (walmart.io)", url: "https://walmart.io/apidocs/affiliates/affiliate-marketing-api", what: "Official product lookup API; the docs describe zipCode/storeId parameters for location-specific price and availability.", verdict: "maybe", label: "Needs approval",
    note: "Requires an approved Walmart affiliate (publisher) account, and store-level access needs further approval. Not set up. If approved, it's the legitimate way to compare store prices." },
  { name: "Scraping walmart.com", url: "https://corporate.walmart.com/terms-of-use", what: "Automated collection of prices from Walmart's website by store or ZIP.", verdict: "no", label: "Not permitted",
    note: "Walmart's Terms of Use prohibit robots, spiders and scraping without written consent. We don't do it." },
  { name: "NielsenIQ / Circana scanner data", url: "https://www.chicagobooth.edu/research/kilts/research-data/nielseniq", what: "Store-level sales and prices used in academic studies.", verdict: "no", label: "Licensed only",
    note: "Licensed to researchers under terms that don't allow republishing store-level prices on a public site." },
];
export const GAS_SOURCES: SourceRow[] = [
  { name: "U.S. EIA weekly retail gasoline prices", url: "https://www.eia.gov/petroleum/gasdiesel/", what: "Official weekly averages for the U.S., regions, 9 states and 10 metro areas. Free API with a key; public-domain data.", verdict: "yes", label: "Used here",
    note: "Area averages only, with no individual stations or brands. Refreshed with `npm run eia` (one request a week)." },
  { name: "Reader observations (this site)", url: withBase("/price-discrimination/submit/"), what: "Pump prices for a brand at a specific station, with ZIP and date.", verdict: "yes", label: "Used here",
    note: "The only source of same-brand, station-by-station comparisons on this site right now. Moderated." },
  { name: "Google Places API (fuelOptions)", url: "https://developers.google.com/maps/documentation/places/web-service/data-fields", what: "Official, paid API that returns per-station fuel prices with an update time.", verdict: "maybe", label: "Live only, paid",
    note: "Needs a billed Google Cloud key (Enterprise + Atmosphere SKU). Google's terms bar storing Places content beyond place IDs, so it can show live prices but can't be used to build a dated history." },
  { name: "OPIS / PDI retail fuel price data", url: "https://www.opisnet.com/", what: "Commercial station-level current and historical prices.", verdict: "maybe", label: "Paid license",
    note: "The industry-standard source; requires a commercial license that permits publication." },
  { name: "GasBuddy", url: "https://www.gasbuddy.com/disclaimer/usa", what: "Crowd-sourced station prices on its website and app.", verdict: "no", label: "Not permitted",
    note: "No public API, and its Terms of Service prohibit scraping or building a database from its price data. We don't use it." },
];
