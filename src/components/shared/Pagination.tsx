"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PageInfo {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

// Pull { pagination } off a paged API response.
export function pageInfo(res: unknown): PageInfo | undefined {
  return (res as { pagination?: PageInfo } | undefined)?.pagination;
}

// 1 … 4 5 [6] 7 8 … 20
function pageList(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | "gap")[] = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(total - 1, page + 1);
  if (from > 2) out.push("gap");
  for (let i = from; i <= to; i++) out.push(i);
  if (to < total - 1) out.push("gap");
  out.push(total);
  return out;
}

export default function Pagination({
  pagination,
  onPageChange,
  noun = "results",
}: {
  pagination?: PageInfo;
  onPageChange: (page: number) => void;
  noun?: string;
}) {
  // Deleting the last row on the last page leaves an empty page: step back.
  const overflow = !!pagination && pagination.total > 0 && pagination.page > pagination.total_pages;
  useEffect(() => {
    if (overflow) onPageChange(pagination!.total_pages);
  }, [overflow, pagination, onPageChange]);

  if (!pagination || pagination.total === 0) return null;
  const { page, page_size, total, total_pages } = pagination;
  const first = (page - 1) * page_size + 1;
  const last = Math.min(page * page_size, total);
  const btn =
    "flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-slate-500">
        Showing <span className="font-semibold text-slate-900">{first}–{last}</span> of{" "}
        <span className="font-semibold text-slate-900">{total}</span> {noun}
      </p>
      {total_pages > 1 && (
        <div className="flex items-center gap-1">
          <button className={`${btn} border border-slate-200 text-slate-700 hover:border-slate-400`} disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pageList(page, total_pages).map((n, i) =>
            n === "gap" ? (
              <span key={`gap-${i}`} className="px-1 text-slate-400">…</span>
            ) : (
              <button
                key={n}
                onClick={() => onPageChange(n)}
                aria-current={n === page ? "page" : undefined}
                className={`${btn} ${n === page ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"}`}
              >
                {n}
              </button>
            ),
          )}
          <button className={`${btn} border border-slate-200 text-slate-700 hover:border-slate-400`} disabled={page >= total_pages} onClick={() => onPageChange(page + 1)} aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </nav>
  );
}
