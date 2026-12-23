"use client";
import { useEffect, useState } from "react";

export default function Countdown({ expiresAt }: { expiresAt: string }) {
  const target = new Date(expiresAt);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (Number.isNaN(target.getTime())) return null;
  const ends = target.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  if (!now) return <span className="cd">Sample ends {ends}</span>;
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return <span className="cd cd-urgent">Expired</span>;
  const t = Math.floor(ms / 1000);
  const d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  const label = d > 0 ? `${d}d ${p(h)}h ${p(m)}m` : `${p(h)}h ${p(m)}m ${p(s)}s`;
  return <span className={`cd ${d === 0 && h < 12 ? "cd-urgent" : ""}`}>Sample ends in {label}</span>;
}
