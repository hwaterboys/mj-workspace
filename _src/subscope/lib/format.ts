export function fmtDate(d: string | null | undefined) {
  if (!d) return "";
  const dt = new Date(d.length === 10 ? d + "T00:00:00Z" : d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
}
export const hostOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
