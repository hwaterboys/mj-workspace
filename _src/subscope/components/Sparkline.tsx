import type { SparkPt } from "@/lib/rank";
import { WINDOW_START } from "@/lib/rank";

const END = "2026-12-05";

export default function Sparkline({ points, className = "" }: { points: SparkPt[]; className?: string }) {
  const pts = points.length === 1 ? [points[0], { ...points[0], date: END }] : points;
  if (pts.length < 2) {
    return <svg className={`spark ${className}`} width="72" height="28" aria-hidden="true" />;
  }
  const t0 = new Date(WINDOW_START + "T00:00:00Z").getTime();
  const t1 = new Date(END + "T00:00:00Z").getTime();
  const xs = pts.map((p) => {
    const t = new Date(p.date + "T00:00:00Z").getTime();
    return 4 + ((Math.min(t1, Math.max(t0, t)) - t0) / (t1 - t0)) * 64;
  });
  const ysAmt = pts.map((p) => p.amount);
  const lo = Math.min(...ysAmt), hi = Math.max(...ysAmt);
  const span = hi - lo || 1;
  const ys = pts.map((p) => 24 - ((p.amount - lo) / span) * 18);
  const d = pts.map((_, i) => `${i ? "L" : "M"}${xs[i].toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  const up = pts[pts.length - 1].amount >= pts[0].amount;
  return (
    <svg className={`spark ${className}`} width="72" height="28" viewBox="0 0 72 28" aria-hidden="true">
      <path d={d} fill="none" stroke={up ? "#b42318" : "#067647"} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={xs[xs.length - 1]} cy={ys[ys.length - 1]} r="2.2" fill={up ? "#b42318" : "#067647"} />
    </svg>
  );
}
