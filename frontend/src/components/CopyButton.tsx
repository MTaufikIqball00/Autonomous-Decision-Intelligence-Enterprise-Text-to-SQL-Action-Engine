"use client";

import React, { useState } from "react";
import { CheckCircle2, FileText } from "lucide-react";

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  className = "",
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!text}
      aria-label={copied ? copiedLabel : label}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer disabled:opacity-50 ${
        copied
          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
      } ${className}`}
    >
      {copied ? (
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
      ) : (
        <FileText className="h-3.5 w-3.5 text-slate-500" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
