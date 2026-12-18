"use client";

import React from "react";

export type KpiTone = "sky" | "emerald" | "amber" | "rose" | "slate";

const TONE_CLASSES: Record<KpiTone, { badge: string; value: string; ring: string }> = {
  sky: {
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    value: "text-slate-900",
    ring: "hover:border-sky-300",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    value: "text-emerald-800",
    ring: "hover:border-emerald-300",
  },
  amber: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    value: "text-amber-900",
    ring: "hover:border-amber-300",
  },
  rose: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    value: "text-rose-800",
    ring: "hover:border-rose-300",
  },
  slate: {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    value: "text-slate-900",
    ring: "hover:border-slate-300",
  },
};

export function KpiStatCard({
  label,
  value,
  subtext,
  badge,
  icon,
  tone = "sky",
  loading = false,
}: {
  label: string;
  value: React.ReactNode;
  subtext?: React.ReactNode;
  badge?: string;
  icon?: React.ReactNode;
  tone?: KpiTone;
  loading?: boolean;
}) {
  const styles = TONE_CLASSES[tone];

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 animate-pulse">
        <div className="h-3 w-24 rounded bg-slate-200" />
        <div className="h-7 w-32 rounded bg-slate-200" />
        <div className="h-3 w-40 rounded bg-slate-100" />
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 p-4 shadow-xs transition-all duration-150 ${styles.ring}`}
    >
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-medium truncate">{label}</span>
        {icon && <span className="shrink-0">{icon}</span>}
      </div>
      <div className={`mt-2 text-xl sm:text-2xl font-bold font-mono-tabular break-words ${styles.value}`}>
        {value}
      </div>
      {(subtext || badge) && (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5">
          {subtext && <div className="text-xs text-slate-500 truncate">{subtext}</div>}
          {badge && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${styles.badge}`}
            >
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
