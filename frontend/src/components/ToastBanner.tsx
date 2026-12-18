"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export function ToastBanner({
  variant = "info",
  message,
  onDismiss,
}: {
  variant?: "success" | "error" | "info";
  message: string;
  onDismiss?: () => void;
}) {
  const styles =
    variant === "success"
      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
      : variant === "error"
      ? "bg-rose-50 border-rose-200 text-rose-900"
      : "bg-sky-50 border-sky-200 text-sky-900";

  const Icon =
    variant === "success" ? CheckCircle2 : variant === "error" ? AlertTriangle : Info;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-3 shadow-xs ${styles}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="break-words">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded hover:bg-black/5 transition-colors cursor-pointer shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
