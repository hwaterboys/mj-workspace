import { listApps, listChanges } from "./data";
import { displayPrice, fmtDelta, fmtPct, parsePrice, pct } from "./summary";
import type { App, Change } from "./types";

/** Inclusive start of the "last 5 years" window, matching "Dec 2021 to now". */
export const WINDOW_START = "2021-12-01";
export const WINDOW_LABEL = "Dec 2021";
export const WINDOW_YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

const yearOf = (d: string) => Number(d.slice(0, 4));
const asOf = (c: Change) => c.effective || c.date;

export type YearPoint = {
  year: number;
  price: string | null;
  amount: number | null;
  kind: "change" | "carried" | "none";
  pct: number | null;
  source: string | null;
  date: string | null;
};
export type SparkPt = { date: string; amount: number };

export type RankRow = {
  slug: string;
  name: string;
  section: string;
  sectionName: string;
  category: string;
  plan: string;
  startPrice: string;
  nowPrice: string;
  startAmount: number;
  nowAmount: number;
  unit: string;
  delta: string;
  pct: number;
  hikes: number;
  /** "Dec 2021" when we have a sourced price in effect at the window start; otherwise "since YYYY". */
  since: string;
  fullWindow: boolean;
  spark: SparkPt[];
  path: string;
};

export type Unranked = { slug: string; name: string; section: string; category: string; path: string; reason: string };

type Pt = { date: string; asOf: string; old: string | null; new: string | null; source: string; current?: boolean; hike: boolean };

function pointsFor(changes: Change[]): Map<string, Pt[]> {
  const m = new Map<string, Pt[]>();
  for (const c of [...changes].sort((a, b) => a.date.localeCompare(b.date))) {
    for (const p of c.prices) {
      if (!m.has(p.plan)) m.set(p.plan, []);
      m.get(p.plan)!.push({ date: c.date, asOf: asOf(c), old: p.old, new: p.new, source: c.source_url, current: p.current, hike: c.type === "price_hike" });
    }
  }
  return m;
}

function retired(pts: Pt[]) { return pts.some((p) => p.current === false); }

/** Score a plan so we consistently pick the main consumer tier, not Family/Executive/add-ons. */
function planScore(plan: string, pts: Pt[]): number {
  const n = plan.toLowerCase();
  let s = 0;
  if (!retired(pts)) s += 25;
  s += Math.min(pts.filter((p) => parsePrice(p.new) || parsePrice(p.old)).length, 6);
  const changed = pts.some((p) => p.hike && p.asOf >= WINDOW_START && pct(p.old, p.new) && pct(p.old, p.new)! !== 0);
  if (changed) s += 8;

  if (/(family|duo|student|teachers|\bexecutive\b|club\+|extra member|royalty|music premium|month to month|non-residents|premium \(4k|black card)/i.test(n)) s -= 30;

  if (
    /^(individual|monthly|annual|personal|standard|gold star|club|base plan|platinum)$/i.test(n) ||
    /^(standard \(ad-free\)|classic|incredi-pass|all-access|essential \(12|game pass ultimate|disney\+ premium|hulu \(no ads\)|hulu \+ live|premium \(no ads\)|premium plus|with showtime|youtube premium \(individual\)|ad-free add-on|annual pass \(us residents\))/i.test(n) ||
    /all apps →.*annual, billed monthly/i.test(n)
  ) s += 40;
  return s;
}

function startAndNow(pts: Pt[]): { start: string; now: string; since: string; fullWindow: boolean } | null {
  const priced = pts.filter((p) => parsePrice(p.old) || parsePrice(p.new));
  if (!priced.length) return null;
  const before = [...pts].filter((p) => p.asOf <= WINDOW_START && parsePrice(p.new));
  let start: string | null = null;
  let since = WINDOW_LABEL;
  let fullWindow = false;
  if (before.length) {
    start = before[before.length - 1].new!;
    fullWindow = true;
  } else {
    const first = priced[0];
    start = parsePrice(first.old) ? first.old : first.new;
    if (!start) return null;
    since = `since ${yearOf(first.date)}`;
  }
  const last = [...pts].reverse().find((p) => parsePrice(p.new));
  if (!start || !last?.new) return null;
  if (!parsePrice(start) || !parsePrice(last.new)) return null;
  if (parsePrice(start)!.unit !== parsePrice(last.new)!.unit) return null;
  return { start, now: last.new, since, fullWindow };
}

export function planYearPoints(changes: Change[], plan: string, years: number[] = WINDOW_YEARS): YearPoint[] {
  const pts = pointsFor(changes).get(plan) ?? [];
  let running: string | null = null;
  const firstYear = pts[0] ? yearOf(pts[0].date) : 9999;
  for (const p of pts) {
    if (yearOf(p.asOf) < years[0] && parsePrice(p.new)) running = p.new;
  }
  return years.map((y) => {
    const inYear = pts.filter((p) => yearOf(p.date) === y && parsePrice(p.new));
    if (inYear.length) {
      const last = inYear[inYear.length - 1];
      const prev = running;
      const unchanged = prev !== null && prev === last.new;
      running = last.new;
      return {
        year: y, price: last.new, amount: parsePrice(last.new)!.amount,
        kind: unchanged ? "carried" as const : "change" as const,
        pct: unchanged ? null : pct(prev, last.new),
        source: last.source, date: last.date,
      };
    }
    if (running && parsePrice(running) && firstYear <= y) {
      return { year: y, price: running, amount: parsePrice(running)!.amount, kind: "carried", pct: null, source: null, date: null };
    }
    return { year: y, price: null, amount: null, kind: "none", pct: null, source: null, date: null };
  });
}

export function sparkPoints(startDate: string, startPrice: string, pts: Pt[]): SparkPt[] {
  const out: SparkPt[] = [{ date: startDate, amount: parsePrice(startPrice)!.amount }];
  for (const p of pts) {
    if (p.date >= startDate && parsePrice(p.new)) {
      const amt = parsePrice(p.new)!.amount;
      if (out[out.length - 1].amount !== amt) out.push({ date: p.date, amount: amt });
    }
  }
  return out;
}

function avgMonths(dates: string[]): number | null {
  if (dates.length < 2) return null;
  const t = dates.map((d) => new Date(d + "T00:00:00Z").getTime()).sort((a, b) => a - b);
  const gaps = t.slice(1).map((x, i) => (x - t[i]) / (1000 * 60 * 60 * 24 * 30.44));
  return Math.round((gaps.reduce((a, b) => a + b, 0) / gaps.length) * 10) / 10;
}

export function fiveYearFor(app: App, changes: Change[]): RankRow | null {
  const byPlan = pointsFor(changes);
  let best: { plan: string; score: number; bounds: NonNullable<ReturnType<typeof startAndNow>> } | null = null;
  for (const [plan, pts] of byPlan) {
    const bounds = startAndNow(pts);
    if (!bounds) continue;
    const inc = pct(bounds.start, bounds.now);
    if (inc === null) continue;
    const score = planScore(plan, pts);
    if (!best || score > best.score) best = { plan, score, bounds };
  }
  if (!best) return null;
  const inc = pct(best.bounds.start, best.bounds.now)!;
  const hikes = changes.filter((c) => c.type === "price_hike" && c.date >= WINDOW_START).length;
  const parsedS = parsePrice(best.bounds.start)!, parsedN = parsePrice(best.bounds.now)!;
  const planPts = byPlan.get(best.plan)!;
  const sparkStart = best.bounds.fullWindow ? WINDOW_START : (planPts.find((p) => parsePrice(p.old) || parsePrice(p.new))!.date);
  return {
    slug: app.slug, name: app.name, section: app.section,
    sectionName: app.section === "memberships" ? "Memberships" : "Subscriptions",
    category: app.category, plan: best.plan,
    startPrice: displayPrice(best.bounds.start), nowPrice: displayPrice(best.bounds.now),
    startAmount: parsedS.amount, nowAmount: parsedN.amount, unit: parsedS.unit,
    delta: fmtDelta(best.bounds.start, best.bounds.now) ?? "",
    pct: inc, hikes, since: best.bounds.since, fullWindow: best.bounds.fullWindow,
    spark: sparkPoints(sparkStart, best.bounds.start, planPts),
    path: `/${app.section}/${app.slug}`,
  };
}

export function fiveYearHikes(changes: Change[]) {
  const all = [...changes].sort((a, b) => a.date.localeCompare(b.date));
  const inWin = all.filter((c) => c.date >= WINDOW_START);
  const hikeDates = inWin.filter((c) => c.type === "price_hike").map((c) => c.date);
  return {
    hikes: hikeDates.length,
    paywallMoves: inWin.filter((c) => c.type !== "price_hike").length,
    avgMonthsBetweenHikes: avgMonths(hikeDates),
  };
}

export function rankEntities(section?: "subscriptions" | "memberships"): { ranked: RankRow[]; unranked: Unranked[] } {
  const apps = listApps(section);
  const ranked: RankRow[] = [];
  const unranked: Unranked[] = [];
  for (const a of apps) {
    const changes = listChanges({ app: a.slug });
    const row = fiveYearFor(a, changes);
    if (row) ranked.push(row);
    else unranked.push({
      slug: a.slug, name: a.name, section: a.section, category: a.category,
      path: `/${a.section}/${a.slug}`,
      reason: changes.some((c) => c.prices.some((p) => p.old || p.new))
        ? "No two comparable prices for a single plan"
        : "Paywall or feature changes only — no list price to compare",
    });
  }
  ranked.sort((a, b) => b.pct - a.pct || b.startAmount - a.startAmount || a.name.localeCompare(b.name));
  return { ranked, unranked };
}

export { fmtPct, displayPrice };
