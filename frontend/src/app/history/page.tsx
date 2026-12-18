"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, History, Play, Search, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CopyButton } from "@/components/CopyButton";
import { SecurityStateBadge } from "@/components/SecurityStateBadge";
import { api } from "@/lib/api";
import type { QueryHistoryItem, SavedQueryDto, VerifiedExecutionStatus } from "@/lib/types";

export default function HistoryAndSavedPage() {
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);
  const [saved, setSaved] = useState<SavedQueryDto[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);

  const filteredSaved = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return saved;
    return saved.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.question.toLowerCase().includes(q) ||
        item.sql_text.toLowerCase().includes(q)
    );
  }, [saved, search]);

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((h) => {
      if (statusFilter !== "all" && h.validation_status !== statusFilter) return false;
      if (!q) return true;
      return (
        h.question.toLowerCase().includes(q) ||
        h.generated_sql.toLowerCase().includes(q) ||
        h.query_id.toLowerCase().includes(q)
      );
    });
  }, [history, search, statusFilter]);

  async function load() {
    try {
      const [h, s] = await Promise.all([api.queryHistory(), api.savedQueries()]);
      setHistory(h);
      setSaved(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed loading query history");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDeleteSaved(id: string) {
    try {
      await api.deleteSavedQuery(id);
      setSaved((prev) => prev.filter((item) => item.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  }

  return (
    <AppShell
      title="Query History & Saved Queries"
      subtitle="Auditable query execution trail and reusable verified analytical queries"
    >
      <div className="space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved queries, questions, SQL, or query ID..."
              className="w-full text-sm focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by validation status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-700"
          >
            <option value="all">All validation statuses</option>
            <option value="validation_passed">validation_passed</option>
            <option value="validation_rejected">validation_rejected</option>
            <option value="validation_pending">validation_pending</option>
          </select>
        </div>

        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Saved Queries ({filteredSaved.length} / {saved.length})
            </h2>
          </div>
          {filteredSaved.length === 0 ? (
            <div className="p-6 text-sm text-slate-500 text-center">
              No saved queries yet. Save any verified query from the NL-to-SQL Workspace.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredSaved.map((item) => (
                <div key={item.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-500">{item.question}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CopyButton text={item.sql_text} label="Copy SQL" copiedLabel="Copied" />
                      <Link
                        href={`/query?q=${encodeURIComponent(item.question)}&sql=${encodeURIComponent(item.sql_text)}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100"
                      >
                        <Play className="h-3 w-3" />
                        Open in Workspace
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(item.id)}
                        aria-label={`Delete saved query ${item.title}`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <pre className="p-2.5 rounded bg-slate-950 text-sky-200 text-[11px] font-mono-tabular overflow-x-auto">
                    <code>{item.sql_text}</code>
                  </pre>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
            <History className="h-4 w-4 text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Execution History ({filteredHistory.length} / {history.length})
            </h2>
          </div>
          {filteredHistory.length === 0 ? (
            <div className="p-6 text-sm text-slate-500 text-center">
              No query executions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredHistory.map((h) => (
                <div key={h.query_id} className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-medium text-slate-900">{h.question}</div>
                    <div className="flex items-center gap-2">
                      {h.generated_sql && (
                        <CopyButton text={h.generated_sql} label="Copy SQL" copiedLabel="Copied" />
                      )}
                      <Link
                        href={`/query?q=${encodeURIComponent(h.question)}${
                          h.generated_sql ? `&sql=${encodeURIComponent(h.generated_sql)}` : ""
                        }`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
                      >
                        <Play className="h-3 w-3" />
                        Re-open
                      </Link>
                      <SecurityStateBadge
                        validationStatus={h.validation_status}
                        executionStatus={h.execution_status as VerifiedExecutionStatus}
                      />
                    </div>
                  </div>
                  <div className="text-[11px] font-mono-tabular text-slate-500">
                    ID: {h.query_id} · Planner: {h.provider_used}/{h.model_used} · Schema v{h.schema_version} ·{" "}
                    {h.rows_returned} row(s) · {h.execution_duration_ms} ms
                  </div>
                  {h.generated_sql && (
                    <pre className="p-2.5 rounded bg-slate-900 text-slate-100 text-[11px] font-mono-tabular overflow-x-auto">
                      <code>{h.generated_sql}</code>
                    </pre>
                  )}
                  {h.error_message && (
                    <div className="text-xs text-rose-700">{h.error_message}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
