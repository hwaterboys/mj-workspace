"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Sparkline from "@/components/Sparkline";
import { fmtPct, type RankRow, type Unranked } from "@/lib/rank";

export default function RankedList({ rows, unranked }: { rows: RankRow[]; unranked: Unranked[] }) {
  const [section, setSection] = useState("");
  const [sort, setSort] = useState<"pct" | "dollars">("pct");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const s = p.get("section") || "";
    setSection(s === "subscriptions" || s === "memberships" ? s : "");
    setSort(p.get("sort") === "dollars" ? "dollars" : "pct");
  }, []);

  const visible = useMemo(() => {
    const filtered = section ? rows.filter((r) => r.section === section) : [...rows];
    if (sort === "dollars") {
      filtered.sort((a, b) => (b.nowAmount - b.startAmount) - (a.nowAmount - a.startAmount) || b.pct - a.pct);
    } else {
      filtered.sort((a, b) => b.pct - a.pct || b.startAmount - a.startAmount || a.name.localeCompare(b.name));
    }
    return filtered;
  }, [rows, section, sort]);

  const visibleUnranked = section ? unranked.filter((u) => u.section === section) : unranked;

  const q = (s: string, so: string) => {
    const p = new URLSearchParams();
    if (s) p.set("section", s);
    if (so !== "pct") p.set("sort", so);
    const str = p.toString();
    return str ? `/?${str}` : "/";
  };

  const sections = [
    { id: "", label: "All" },
    { id: "subscriptions", label: "Subscriptions" },
    { id: "memberships", label: "Memberships" },
  ];
  return (
    <div>
      <div className="rank-toolbar">
        <div className="pills" role="group" aria-label="Category">
          {sections.map((s) => (
            <Link key={s.id || "all"} href={q(s.id, sort)} className={`pill ${section === s.id ? "on" : ""}`} aria-current={section === s.id ? "page" : undefined} onClick={() => setSection(s.id)}>{s.label}</Link>
          ))}
        </div>
        <div className="pills" role="group" aria-label="Sort">
          <Link href={q(section, "pct")} className={`pill ${sort === "pct" ? "on" : ""}`} aria-current={sort === "pct" ? "page" : undefined} onClick={() => setSort("pct")}>Biggest % first</Link>
          <Link href={q(section, "dollars")} className={`pill ${sort === "dollars" ? "on" : ""}`} aria-current={sort === "dollars" ? "page" : undefined} onClick={() => setSort("dollars")}>Biggest $ first</Link>
        </div>
      </div>

      <div className="rank-head" aria-hidden="true">
        <span className="rh-n">#</span>
        <span>Service</span>
        <span>Plan</span>
        <span>Then → now</span>
        <span className="rh-right">Change</span>
        <span className="rh-right">Hikes</span>
        <span className="rh-spark">5-year path</span>
      </div>
      <ol className="rank-list">
        {visible.map((r, i) => (
          <li key={r.slug}>
            <Link href={r.path} className="rank-row">
              <span className="rh-n">{i + 1}</span>
              <span className="rank-id">
                <b>{r.name}</b>
                <span className="rank-meta">{r.sectionName} · {r.category}</span>
              </span>
              <span className="rank-plan">{r.plan}</span>
              <span className="rank-prices">
                <span>{r.startPrice} → {r.nowPrice}</span>
                <span className="rank-meta">{r.fullWindow ? "Dec 2021 to now" : r.since}</span>
              </span>
              <span className="rank-change">
                <span className={`rank-pct ${r.pct > 0 ? "up" : r.pct < 0 ? "down" : ""}`}>{fmtPct(r.pct)}</span>
                <span className="rank-delta">{r.delta}</span>
              </span>
              <span className="rank-hikes">{r.hikes} {r.hikes === 1 ? "hike" : "hikes"}</span>
              <span className="rh-spark"><Sparkline points={r.spark} /></span>
            </Link>
          </li>
        ))}
      </ol>
      {visibleUnranked.length > 0 && (
        <div className="rank-unranked">
          <h2>Tracked, but no comparable price</h2>
          <p className="muted">These have sourced paywall or feature changes, but not two list prices we can compare on one plan.</p>
          <ul>
            {visibleUnranked.map((u) => (
              <li key={u.slug}><Link href={u.path}>{u.name}</Link> <span className="muted">· {u.reason}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
