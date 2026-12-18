"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Database,
  LayoutDashboard,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { KpiStatCard } from "@/components/KpiStatCard";
import { SecurityStateBadge } from "@/components/SecurityStateBadge";
import { ToastBanner } from "@/components/ToastBanner";
import { api } from "@/lib/api";
import type { OverviewResponse, VerifiedExecutionStatus } from "@/lib/types";

export default function OverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const loadOverview = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    setError(null);
    try {
      const resp = await api.overview();
      setData(resp);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load overview");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOverview(false);
  }, [loadOverview]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      void loadOverview(false);
    }, 30000);
    return () => window.clearInterval(id);
  }, [autoRefresh, loadOverview]);

  return (
    <AppShell
      title="Executive Analytics Overview"
      subtitle="Live telemetry from separated PostgreSQL metadata & read-only analytics source"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-500">
            Real-time operational counts backed strictly by audited PostgreSQL tables.
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded border-slate-300"
              />
              Auto-refresh (30s)
            </label>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadOverview(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <ToastBanner variant="error" message={error} onDismiss={() => setError(null)} />
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiStatCard label="Source DB Health" value="" loading />
            <KpiStatCard label="Permitted Schema Catalog" value="" loading />
            <KpiStatCard label="Executed / Blocked Queries" value="" loading />
            <KpiStatCard label="Active SQL Planner" value="" loading />
          </div>
        )}

        {data && (
          <div className="space-y-6">
            {/* Live Telemetry Cards (strictly from real API/DB counts) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiStatCard
                label="Source DB Health"
                value={data.source_db_status}
                subtext={data.source_db_identity}
                tone="emerald"
                icon={<Database className="h-4 w-4 text-emerald-600" />}
              />
              <KpiStatCard
                label="Permitted Schema Catalog"
                value={`${data.permitted_table_count} tables`}
                subtext={`v${data.schema_version} · ${data.permitted_column_count} cols · ${data.active_metric_count} metrics`}
                tone="sky"
                icon={<ShieldCheck className="h-4 w-4 text-sky-600" />}
              />
              <KpiStatCard
                label="Executed / Blocked Queries"
                value={`${data.total_query_executions} total`}
                subtext={`${data.rejected_query_count} blocked by AST validator`}
                badge={data.rejected_query_count > 0 ? "Guarded" : "Clean"}
                tone={data.rejected_query_count > 0 ? "rose" : "sky"}
                icon={<Activity className="h-4 w-4 text-sky-600" />}
              />
              <KpiStatCard
                label="Active SQL Planner"
                value={data.active_provider_type}
                subtext={`${data.active_provider_model} · ${data.active_action_rules ?? 0} monitor rule(s)`}
                badge={
                  (data.pending_action_proposals ?? 0) > 0
                    ? `${data.pending_action_proposals} pending HITL`
                    : `${data.saved_query_count} saved · ${data.dashboard_count} dash`
                }
                tone={(data.pending_action_proposals ?? 0) > 0 ? "amber" : "slate"}
                icon={<ShieldAlert className="h-4 w-4 text-amber-600" />}
              />
            </div>

            {/* Hero Launch Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
              <div>
                <h2 className="text-base font-semibold">
                  Ask Natural Language Questions Against Verified Enterprise Schemas
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Every query is AST-parsed, schema-checked, row-capped, and executed in a read-only PostgreSQL transaction.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Link
                  href="/query"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
                >
                  Open NL-to-SQL Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/actions"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/15 transition-colors"
                >
                  <ShieldAlert className="h-4 w-4 text-amber-300" />
                  Action Center
                </Link>
                <Link
                  href="/dashboards"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/15 transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4 text-sky-300" />
                  Dashboards
                </Link>
              </div>
            </div>

            {/* Recent Audited Executions */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Recent Audited Query Executions
                </h2>
                <Link href="/history" className="text-xs font-medium text-sky-600 hover:underline">
                  View Full History
                </Link>
              </div>
              {data.recent_queries.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    title="No Queries Executed Yet"
                    description="Launch your first natural language analytics question in the NL-to-SQL Workspace."
                    actionLabel="Go to Workspace"
                    actionHref="/query"
                  />
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recent_queries.map((q) => (
                    <div
                      key={q.query_id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {q.question}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-slate-500 mt-0.5">
                          ID: {q.query_id} · {q.rows_returned} row(s) · {q.duration_ms} ms
                        </div>
                      </div>
                      <SecurityStateBadge
                        validationStatus={q.validation_status}
                        executionStatus={q.execution_status as VerifiedExecutionStatus}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
