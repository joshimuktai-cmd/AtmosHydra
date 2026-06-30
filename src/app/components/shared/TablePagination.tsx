/**
 * TablePagination — Minimal pagination for table footers.
 * CSS-variable driven, Figtree only, 4px grid.
 */

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const FG = "'Figtree', sans-serif";

export interface TablePaginationProps {
  currentPage: number;
  totalItems?: number;
  totalPages?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
}

export function TablePagination({ currentPage, totalItems, totalPages: tp, pageSize = 20, onPageChange }: TablePaginationProps) {
  const totalPages = tp ?? Math.max(1, Math.ceil((totalItems || 0) / pageSize));

  return (
    <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        style={{
          width: 24, height: 24,
          display: "flex", alignItems: "center", justifyContent: "center",
          border: "1px solid var(--border)", borderRadius: "var(--radius)",
          backgroundColor: "var(--card)", cursor: currentPage <= 1 ? "default" : "pointer",
          opacity: currentPage <= 1 ? 0.4 : 1,
        }}
      >
        <ChevronLeft style={{ width: 12, height: 12, color: "var(--foreground)" }} />
      </button>
      <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--foreground)", fontWeight: 500, minWidth: 40, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
        {currentPage} / {totalPages}
      </span>
      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        style={{
          width: 24, height: 24,
          display: "flex", alignItems: "center", justifyContent: "center",
          border: "1px solid var(--border)", borderRadius: "var(--radius)",
          backgroundColor: "var(--card)", cursor: currentPage >= totalPages ? "default" : "pointer",
          opacity: currentPage >= totalPages ? 0.4 : 1,
        }}
      >
        <ChevronRight style={{ width: 12, height: 12, color: "var(--foreground)" }} />
      </button>
    </div>
  );
}

export function usePagination(totalItems: number, pageSize: number = 20) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const paginate = <T,>(items: T[]): T[] => items.slice(startIndex, endIndex);

  return { currentPage, setCurrentPage, totalPages, pageSize, startIndex, endIndex, paginate };
}
