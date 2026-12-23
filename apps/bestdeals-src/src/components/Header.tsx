"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { categories } from "@/lib/taxonomy";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/deals?q=${encodeURIComponent(q)}` : "/deals");
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center gap-3 py-3">
          <Logo />
          <form
            onSubmit={onSearch}
            className="hidden md:flex flex-1 max-w-xl mx-auto"
            role="search"
          >
            <label className="sr-only" htmlFor="site-search">
              Search deals
            </label>
            <input
              id="site-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cruises, TVs, gift cards…"
              className="w-full rounded-full border border-line bg-card px-4 py-2 text-sm text-ink placeholder:text-ink-soft outline-none focus:border-gold"
            />
          </form>
          <nav className="hidden lg:flex items-center gap-5 ml-auto text-sm font-medium">
            <Link href="/deals" className="hover:text-gold">
              All deals
            </Link>
            <Link href="/discounts" className="hover:text-gold">
              Senior / Military / Student
            </Link>
            <Link href="/about" className="hover:text-gold">
              About
            </Link>
          </nav>
          <button
            type="button"
            className="ml-auto lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <>
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
        <div className="hidden md:flex flex-wrap gap-1 pb-3 -mx-1 text-[13px]">
          {categories.map((c) => {
            const href = `/category/${c.id}`;
            const active = pathname.replace(/\/$/, "") === href;
            return (
              <Link
                key={c.id}
                href={href}
                className={`whitespace-nowrap rounded-full px-3 py-1 border transition ${
                  active
                    ? "bg-ink text-paper border-ink"
                    : "border-transparent text-ink-soft hover:border-line hover:bg-card"
                }`}
              >
                {c.name}
              </Link>
            );
          })}
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-paper px-4 py-4 space-y-3">
          <form onSubmit={onSearch} className="md:hidden" role="search">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search deals…"
              className="w-full rounded-full border border-line bg-card px-4 py-2 text-sm text-ink placeholder:text-ink-soft"
            />
          </form>
          <div className="flex flex-col gap-1 text-sm font-medium">
            <Link href="/deals" onClick={() => setOpen(false)} className="py-1.5">
              All deals
            </Link>
            <Link href="/discounts" onClick={() => setOpen(false)} className="py-1.5">
              Senior / Military / Student
            </Link>
            <Link href="/about" onClick={() => setOpen(false)} className="py-1.5">
              About
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.id}`}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-line bg-card px-3 py-2 text-sm"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
