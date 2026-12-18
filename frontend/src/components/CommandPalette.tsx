"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  BookOpen,
  Database,
  History,
  LayoutDashboard,
  MessageSquareText,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";

const COMMAND_ROUTES = [
  { href: "/", label: "Executive Overview", keywords: "home telemetry kpi status", icon: Activity },
  { href: "/query", label: "NL-to-SQL Workspace", keywords: "ask sql generate query ai", icon: MessageSquareText },
  { href: "/schema", label: "Schema Explorer", keywords: "tables columns foreign keys postgres", icon: Database },
  { href: "/semantics", label: "Semantic Catalog", keywords: "metrics revenue profit definitions", icon: BookOpen },
  { href: "/history", label: "History & Saved Queries", keywords: "logs saved reopen rerun", icon: History },
  { href: "/dashboards", label: "Dashboard Builder", keywords: "widgets charts live refresh", icon: LayoutDashboard },
  { href: "/actions", label: "Action Center (HITL)", keywords: "rules proposals approve webhook", icon: ShieldAlert },
  { href: "/admin", label: "Governance & RBAC", keywords: "users roles policies connections audit", icon: ShieldCheck },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ROUTES;
    return COMMAND_ROUTES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        router.push(filtered[activeIdx].href);
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, activeIdx, router, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Navigation Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2.5">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to workspace, schema, actions, or governance..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No matching workspace route for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={item.href}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    router.push(item.href);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-sky-50 text-sky-900 border border-sky-200"
                      : "text-slate-700 hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${isSelected ? "text-sky-600" : "text-slate-400"}`} />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  <span className="text-[11px] font-mono-tabular text-slate-400">
                    {item.href}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Use ↑/↓ to navigate, Enter to open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
