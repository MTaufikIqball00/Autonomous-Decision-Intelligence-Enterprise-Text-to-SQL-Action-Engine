"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Download, Search, Table2 } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import type { ColumnMeta, VerifiedResultSummary } from "@/lib/types";

export function ResultTable({
  columns,
  rows,
  summary,
  allowExport,
  onExportCsv,
  exporting,
}: {
  columns: ColumnMeta[];
  rows: unknown[][];
  summary: VerifiedResultSummary | null;
  allowExport: boolean;
  onExportCsv?: () => void;
  exporting?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [pageSize, setPageSize] = useState<number>(25);
  const [page, setPage] = useState<number>(1);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      row.some((cell) => cell !== null && cell !== undefined && String(cell).toLowerCase().includes(q))
    );
  }, [rows, search]);

  const sortedRows = useMemo(() => {
    if (sortCol === null) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filteredRows, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, safePage, pageSize]);

  const jsonPreviewText = useMemo(() => {
    const objs = sortedRows.slice(0, 100).map((r) => {
      const out: Record<string, unknown> = {};
      columns.forEach((c, idx) => {
        out[c.name] = r[idx] ?? null;
      });
      return out;
    });
    return JSON.stringify(objs, null, 2);
  }, [columns, sortedRows]);

  const markdownTableText = useMemo(() => {
    if (columns.length === 0) return "";
    const header = `| ${columns.map((c) => c.name).join(" | ")} |`;
    const sep = `| ${columns.map(() => "---").join(" | ")} |`;
    const body = sortedRows
      .slice(0, 50)
      .map((r) => `| ${columns.map((_, idx) => String(r[idx] ?? "NULL")).join(" | ")} |`);
    return [header, sep, ...body].join("\n");
  }, [columns, sortedRows]);

  function toggleSort(colIdx: number) {
    if (sortCol === colIdx) {
      if (sortDir === "asc") {
        setSortDir("desc");
      } else {
        setSortCol(null);
      }
    } else {
      setSortCol(colIdx);
      setSortDir("asc");
    }
    setPage(1);
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Table2 className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Verified Query Result Table
          </h2>
          {summary && (
            <span className="text-xs font-mono-tabular text-slate-500">
              ({summary.row_count} row{summary.row_count === 1 ? "" : "s"} ·{" "}
              {summary.duration_ms} ms)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {rows.length > 0 && (
            <>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Filter result rows"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filter rows..."
                  className="pl-7 pr-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs text-slate-700 w-36 sm:w-44 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
              <CopyButton text={jsonPreviewText} label="JSON" copiedLabel="JSON Copied" />
              <CopyButton text={markdownTableText} label="Markdown" copiedLabel="MD Copied" />
            </>
          )}

          {onExportCsv && (
            <button
              type="button"
              disabled={!allowExport || exporting || rows.length === 0}
              onClick={onExportCsv}
              title={
                allowExport
                  ? "Export verified query rows as CSV"
                  : "Export restricted by your RBAC role policy"
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                allowExport && rows.length > 0
                  ? "bg-white border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              {exporting ? "Exporting..." : allowExport ? "Export CSV" : "Export Denied (RBAC)"}
            </button>
          )}
        </div>
      </div>

      {summary?.is_truncated && (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex items-center gap-2 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            {summary.truncation_reason ||
              "Result set truncated to configured row/byte limit."}
          </span>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          Query executed cleanly and returned 0 matching rows.
        </div>
      ) : sortedRows.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No rows match filter &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto max-h-[440px]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 sticky top-0 z-10">
                <tr>
                  {columns.map((col, idx) => {
                    const isSorted = sortCol === idx;
                    return (
                      <th
                        key={idx}
                        scope="col"
                        className="px-3.5 py-2.5 text-left font-semibold text-slate-700 whitespace-nowrap border-b border-slate-200"
                      >
                        <button
                          type="button"
                          onClick={() => toggleSort(idx)}
                          className="inline-flex items-center gap-1 text-left hover:text-sky-700 cursor-pointer"
                          title={`Sort by ${col.name}`}
                        >
                          <span>{col.name}</span>
                          {isSorted && (
                            <span className="text-[10px] font-mono-tabular text-sky-600">
                              {sortDir === "asc" ? "▲" : "▼"}
                            </span>
                          )}
                        </button>
                        <div className="text-[10px] font-mono-tabular font-normal text-slate-400">
                          {col.type_name}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {pagedRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80">
                    {columns.map((col, cIdx) => {
                      const cell = row[cIdx];
                      const isNum = typeof cell === "number";
                      return (
                        <td
                          key={cIdx}
                          className={`px-3.5 py-2 whitespace-nowrap text-slate-800 ${
                            isNum ? "font-mono-tabular text-right" : ""
                          }`}
                        >
                          {cell === null || cell === undefined ? (
                            <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-400 font-mono-tabular text-[10px]">
                              NULL
                            </span>
                          ) : typeof cell === "boolean" ? (
                            <span className="font-mono-tabular">
                              {cell ? "true" : "false"}
                            </span>
                          ) : typeof cell === "number" ? (
                            formatNumber(cell, col.name)
                          ) : (
                            String(cell)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {sortedRows.length > 10 && (
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <div className="font-mono-tabular">
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, sortedRows.length)} of {sortedRows.length} row(s)
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Rows per page"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="px-2 py-1 rounded border border-slate-200 bg-white text-xs"
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                  <option value={100}>100 / page</option>
                </select>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <span className="font-mono-tabular">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function formatNumber(n: number, colName: string): string {
  const lower = colName.toLowerCase();
  if (lower.includes("year") || lower.includes("id") || lower.includes("count")) {
    return Number.isInteger(n) ? n.toLocaleString("en-US") : n.toFixed(2);
  }
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
