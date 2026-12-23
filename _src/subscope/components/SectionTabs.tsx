import Link from "next/link";
import { SECTIONS } from "@/lib/sections";
export default function SectionTabs({ current }: { current?: string }) {
  return (
    <nav aria-label="Categories" className="tabs">
      <div className="wrap tabs-inner">
        {SECTIONS.map((s) => (
          <Link key={s.slug} href={`/${s.slug}`} className={`tab ${current === s.slug ? "on" : ""}`} aria-current={current === s.slug ? "page" : undefined}>{s.name}</Link>
        ))}
      </div>
    </nav>
  );
}
