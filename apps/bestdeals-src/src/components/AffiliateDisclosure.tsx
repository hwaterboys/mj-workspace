import Link from "next/link";

export function AffiliateDisclosure({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <p className={`text-xs text-ink-soft ${className}`}>
        We may earn a commission from this link.{" "}
        <Link href="/disclosure" className="underline hover:text-gold">
          Advertising disclosure
        </Link>
        .
      </p>
    );
  }
  return (
    <p className={`text-sm text-ink-soft ${className}`}>
      We may earn a commission if you buy through this link, at no extra cost
      to you.{" "}
      <Link href="/disclosure" className="underline hover:text-gold">
        Advertising disclosure
      </Link>
      .
    </p>
  );
}

export function Placeholder({ children }: { children: string }) {
  return (
    <span className="inline-block rounded-sm bg-paper-2 px-1.5 py-0.5 font-mono text-[0.95em] text-sample">
      {children}
    </span>
  );
}
