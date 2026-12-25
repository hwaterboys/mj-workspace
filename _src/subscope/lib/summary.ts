import type { Change } from "./types";

/** Parse "$15.49/mo", "$1,449/yr", "+$2.99/mo", "$6.99/mo ($69.99/yr)" → { amount, unit }. */
export function parsePrice(s: string | null | undefined): { amount: number; unit: string } | null {
  if (!s) return null;
  const m = s.match(/^\+?\$(\d{1,3}(?:,\d{3})*(?:\.\d+)?)(?:\/(mo|yr))?/);
  return m ? { amount: parseFloat(m[1].replace(/,/g, "")), unit: m[2] || "" } : null;
}
export function pct(from: string | null | undefined, to: string | null | undefined): number | null {
  const a = parsePrice(from), b = parsePrice(to);
  if (!a || !b || a.unit !== b.unit || !a.amount) return null;
  return Math.round(((b.amount - a.amount) / a.amount) * 1000) / 10;
}
export const fmtPct = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Number.isInteger(Math.abs(n)) ? Math.abs(n) : Math.abs(n).toFixed(1)}%`;

export function fmtDelta(from: string, to: string): string | null {
  const a = parsePrice(from), b = parsePrice(to);
  if (!a || !b || a.unit !== b.unit) return null;
  const d = Math.round((b.amount - a.amount) * 100) / 100;
  const mag = Number.isInteger(d) ? String(Math.abs(d)) : Math.abs(d).toFixed(2);
  const unit = a.unit ? `/${a.unit}` : "";
  const sign = d > 0 ? "+" : d < 0 ? "−" : "";
  return `${sign}$${mag}${unit}`;
}

export function displayPrice(s: string): string {
  return s.replace(/^\+/, "").replace(/ \(.*\)$/, "");
}

export type YearCell =
  | { kind: "change"; price: string; prev: string | null; pct: number | null; date: string; source: string }
  | { kind: "carried"; price: string }
  | { kind: "none" };

export type PlanRow = {
  plan: string;
  /** Earliest price on record: the "old" side of the first change, if the source gave one. */
  baseline: { price: string; year: number } | null;
  cells: Record<number, YearCell>;
  retired: boolean;
};

export type AppSummary = {
  years: number[];
  plans: PlanRow[];
  changeCount: number;
  hikes: number;
  paywallMoves: number;
  avgMonthsBetweenHikes: number | null;
  firstDate: string;
  lastDate: string;
  /** Biggest-coverage plan used for the "since first record" headline. */
  headline: { plan: string; from: string; to: string; fromYear: number; toYear: number; pct: number } | null;
  /** Largest cumulative % increase across comparable plans, used for sorting. */
  maxIncrease: number;
};

const yearOf = (d: string) => Number(d.slice(0, 4));

export function summarize(all: Change[], yearRange?: number[]): AppSummary {
  const changes = [...all].sort((a, b) => a.date.localeCompare(b.date));
  const fromChanges = [...new Set(changes.map((c) => yearOf(c.date)))];
  const years = yearRange?.length ? yearRange : fromChanges;

  // Per-plan ordered points
  const order: string[] = [];
  const points = new Map<string, { date: string; old: string | null; new: string | null; source: string; current?: boolean }[]>();
  for (const c of changes) {
    for (const p of c.prices) {
      if (!points.has(p.plan)) { points.set(p.plan, []); order.push(p.plan); }
      points.get(p.plan)!.push({ date: c.date, old: p.old, new: p.new, source: c.source_url, current: p.current });
    }
  }

  const plans: PlanRow[] = order.map((plan) => {
    const pts = points.get(plan)!;
    const baseline = pts[0].old ? { price: pts[0].old, year: yearOf(pts[0].date) } : null;
    const cells: Record<number, YearCell> = {};
    let running: string | null = baseline?.price ?? null;
    const firstYear = yearOf(pts[0].date);
    // Apply earlier points so a 2021–2026 table carries the true price into the window.
    for (const p of pts) {
      if (yearOf(p.date) < years[0] && p.new) running = p.new;
    }
    for (const y of years) {
      const inYear = pts.filter((p) => yearOf(p.date) === y && p.new);
      if (inYear.length) {
        const last = inYear[inYear.length - 1];
        const startOfYear = running;
        const unchanged = startOfYear !== null && startOfYear === last.new;
        cells[y] = unchanged
          ? { kind: "carried", price: last.new! }
          : { kind: "change", price: last.new!, prev: startOfYear, pct: pct(startOfYear, last.new), date: last.date, source: last.source };
        running = last.new;
      } else if (running !== null && firstYear <= y) {
        cells[y] = { kind: "carried", price: running };
      } else cells[y] = { kind: "none" };
    }
    return { plan, baseline, cells, retired: pts.some((p) => p.current === false) };
  });

  const hikeDates = changes.filter((c) => c.type === "price_hike").map((c) => new Date(c.date + "T00:00:00Z").getTime());
  let avg: number | null = null;
  if (hikeDates.length >= 2) {
    const gaps = hikeDates.slice(1).map((t, i) => (t - hikeDates[i]) / (1000 * 60 * 60 * 24 * 30.44));
    avg = Math.round((gaps.reduce((a, b) => a + b, 0) / gaps.length) * 10) / 10;
  }

  // Cumulative increase per plan: earliest known price → latest price (same unit).
  let headline: AppSummary["headline"] = null;
  let maxIncrease = 0;
  let bestScore = -1;
  for (const [plan, pts] of points) {
    const first = pts.find((p) => parsePrice(p.old) || parsePrice(p.new));
    if (!first) continue;
    const from = parsePrice(first.old) ? first.old! : first.new!;
    const fromYear = yearOf(first.date);
    const lastPt = [...pts].reverse().find((p) => parsePrice(p.new));
    if (!lastPt) continue;
    const inc = pct(from, lastPt.new);
    if (inc === null) continue;
    maxIncrease = Math.max(maxIncrease, inc);
    const priced = pts.filter((p) => parsePrice(p.new)).length + (parsePrice(first.old) ? 1 : 0);
    const monthly = parsePrice(from)!.unit === "mo" ? 0.5 : 0;
    const score = priced + monthly + inc / 1000; // most data points, prefer monthly, then larger increase
    if (score > bestScore && inc > 0) {
      bestScore = score;
      headline = { plan, from, to: lastPt.new!, fromYear, toYear: yearOf(lastPt.date), pct: inc };
    }
  }

  return {
    years, plans, changeCount: changes.length,
    hikes: changes.filter((c) => c.type === "price_hike").length,
    paywallMoves: changes.filter((c) => c.type !== "price_hike").length,
    avgMonthsBetweenHikes: avg,
    firstDate: changes[0]?.date ?? "", lastDate: changes[changes.length - 1]?.date ?? "",
    headline, maxIncrease,
  };
}
