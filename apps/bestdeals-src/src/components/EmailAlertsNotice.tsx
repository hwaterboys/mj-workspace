export function EmailAlertsNotice({
  variant = "newsletter",
  compact = false,
  tone = "dark",
}: {
  variant?: "newsletter" | "price-drop";
  compact?: boolean;
  tone?: "dark" | "light";
}) {
  const title =
    variant === "price-drop" ? "Price-drop alerts coming soon" : "Email alerts coming soon";
  const copy =
    variant === "price-drop"
      ? "This preview does not collect email addresses. Check back later if you want a note when a sample listing changes."
      : "Newsletter signup is not open on this static preview, and no email addresses are collected.";

  const shell =
    tone === "light"
      ? "rounded-2xl border border-line bg-paper-2 px-4 py-4 text-ink"
      : "rounded-2xl border border-white/15 bg-white/5 px-4 py-4 text-paper";
  const body = tone === "light" ? "text-ink-soft" : "text-paper/70";

  return (
    <div className={`${shell} ${compact ? "" : "w-full"}`}>
      <p className="text-sm font-medium">{title}</p>
      <p className={`mt-1 text-xs leading-relaxed ${body}`}>{copy}</p>
    </div>
  );
}
