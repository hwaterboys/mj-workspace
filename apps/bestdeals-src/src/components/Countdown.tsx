"use client";

import { useEffect, useState } from "react";

function parts(target: Date, now: Date) {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return null;
  const total = Math.floor(ms / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return { days, hours, minutes, seconds };
}

export function Countdown({
  expiresAt,
  className = "",
}: {
  expiresAt: string;
  className?: string;
}) {
  const target = new Date(expiresAt);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (Number.isNaN(target.getTime())) return null;

  const shell = `inline-block min-h-[1.25rem] min-w-[14ch] tabular-nums ${className}`;

  if (!now) {
    return (
      <span className={shell}>
        Ends {target.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
      </span>
    );
  }
  const p = parts(target, now);
  if (!p) {
    return <span className={`text-coral font-medium ${shell}`}>Expired</span>;
  }

  const label =
    p.days > 0
      ? `${p.days}d ${String(p.hours).padStart(2, "0")}h ${String(p.minutes).padStart(2, "0")}m`
      : `${String(p.hours).padStart(2, "0")}h ${String(p.minutes).padStart(2, "0")}m ${String(p.seconds).padStart(2, "0")}s`;

  const urgent = p.days === 0 && p.hours < 12;

  return (
    <span className={`${shell} ${urgent ? "text-coral font-medium" : ""}`}>
      Ends in {label}
    </span>
  );
}
