import Link from "next/link";

export function Logo({
  compact = false,
  inverted = false,
}: {
  compact?: boolean;
  inverted?: boolean;
}) {
  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      <span
        className={`relative grid place-items-center h-9 w-9 rounded-lg font-display font-semibold text-sm ${
          inverted
            ? "bg-gold-bright text-ink"
            : "bg-ink text-gold-bright shadow-[inset_0_0_0_1px_rgba(227,163,26,0.35)]"
        }`}
      >
        BD
        <span
          className={`absolute -left-1 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full ${
            inverted ? "bg-ink" : "bg-paper"
          }`}
        />
        <span
          className={`absolute -right-1 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full ${
            inverted ? "bg-ink" : "bg-paper"
          }`}
        />
      </span>
      {!compact && (
        <span
          className={`font-display text-[1.35rem] leading-none tracking-tight ${
            inverted ? "text-paper" : "text-ink"
          }`}
        >
          Best Deals
        </span>
      )}
    </Link>
  );
}
