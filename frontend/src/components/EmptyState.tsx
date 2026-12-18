"use client";

import React from "react";
import Link from "next/link";
import { Database } from "lucide-react";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  icon,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center space-y-3">
      <div className="mx-auto h-10 w-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
        {icon || <Database className="h-5 w-5" />}
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">{description}</p>
      </div>
      {actionLabel && actionHref && (
        <div className="pt-1">
          <Link
            href={actionHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors"
          >
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}
