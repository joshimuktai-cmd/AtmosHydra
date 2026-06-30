/**
 * EdgeTable — faithful EDGE Design System data-table primitive.
 *
 * Fully token-driven (see /styles/theme.css). The brand/primary color is
 * currently BLACK and corner radius 2px — both flow from CSS vars, so this
 * table inherits the theme automatically. NO hardcoded colors or radii.
 *
 * Anatomy (top → bottom):
 *   • Card shell (var(--card), 1px var(--border), var(--radius-card), var(--elevation-xs))
 *   • Section header (optional) — title / subtitle / count pill / search / actions
 *   • Horizontal-scroll wrapper → <table>
 *       - Column header row (var(--secondary) bg, 44px, sortable arrows)
 *       - Body rows (72px comfortable, hover tint, selected left-bar)
 *   • Pagination footer (optional)
 *   • Empty state (when rows is empty)
 *
 * Cell-recipe kit is exported from this same file (TextCell, LeadAvatarCell,
 * MonoCell, BadgeListCell, ProgressTrendCell, ActionsCell, CheckboxCell).
 */

import React from "react";
import {
  ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Check, ListFilter,
} from "lucide-react";
import { StatusBadge, type BadgeColorFamily } from "./StatusBadge";

/* ------------------------------------------------------------------ */
/*  Public API                                                         */
/* ------------------------------------------------------------------ */

export type Align = "left" | "right" | "center";

export interface EdgeColumn<Row> {
  id: string;
  header: React.ReactNode;
  align?: Align;
  width?: number | string;
  /** Mark an important column sortable — adds a clickable sort affordance
   *  to its header. Provide `sortAccessor` for the value to sort by. */
  sortable?: boolean;
  sortAccessor?: (row: Row) => string | number;
  /** Mark a column filterable — adds a funnel affordance to its header that
   *  opens a single-select value list (aligned to that column's data). */
  filterable?: boolean;
  filterAccessor?: (row: Row) => string;
  cell: (row: Row) => React.ReactNode;
}

export interface EdgeTableProps<Row> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  count?: number;
  search?: { value: string; onChange: (v: string) => void; placeholder?: string };
  headerActions?: React.ReactNode;
  columns: EdgeColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  onRowClick?: (row: Row) => void;
  selectedKey?: string | null;
  selectable?: boolean;
  selectedRowKeys?: Set<string>;
  onToggleRow?: (key: string) => void;
  onToggleAll?: () => void;
  sort?: { columnId: string; dir: "asc" | "desc" };
  onSortChange?: (columnId: string) => void;
  pagination?: { page: number; totalPages: number; onPrev: () => void; onNext: () => void };
  emptyState?: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Hover styling injected once (perf — no per-row JS handlers)         */
/* ------------------------------------------------------------------ */

const STYLE_ID = "edge-table-styles";
let styleInjected = false;
function useEdgeTableStyles() {
  if (styleInjected) return;
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) { styleInjected = true; return; }
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = `
    .edge-table-row { transition: background-color 120ms ease; }
    /* Zebra striping — alternating light grey / white rows. */
    .edge-table-row:nth-child(odd)  { background-color: var(--edge-gray-50); }
    .edge-table-row:nth-child(even) { background-color: var(--edge-white); }
    .edge-table-row.edge-row-selected { background-color: var(--secondary); }
    .edge-table-row.edge-clickable { cursor: pointer; }
    .edge-table-row.edge-clickable:hover:not(.edge-row-selected) { background-color: var(--edge-gray-100); }
    .edge-filter-row:hover { background-color: var(--edge-gray-100); }
  `;
  document.head.appendChild(el);
  styleInjected = true;
}

/* ------------------------------------------------------------------ */
/*  Header checkbox (20px)                                              */
/* ------------------------------------------------------------------ */

function HeaderCheckbox({ checked, indeterminate, onChange }: {
  checked: boolean; indeterminate?: boolean; onChange: () => void;
}) {
  const active = checked || indeterminate;
  return (
    <div
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      onClick={(e) => { e.stopPropagation(); onChange(); }}
      style={{
        width: 20, height: 20, borderRadius: "var(--radius-tag)",
        border: active ? "none" : "1px solid var(--border)",
        backgroundColor: active ? "var(--primary)" : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", flexShrink: 0,
      }}
    >
      {checked && <Check size={14} color="var(--primary-foreground)" strokeWidth={3} />}
      {!checked && indeterminate && (
        <span style={{ width: 10, height: 2, backgroundColor: "var(--primary-foreground)" }} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  EdgeTable                                                           */
/* ------------------------------------------------------------------ */

export function EdgeTable<Row>(props: EdgeTableProps<Row>): JSX.Element {
  useEdgeTableStyles();
  const {
    title, subtitle, count, headerActions,
    columns, rows, rowKey, onRowClick, selectedKey,
    selectable, selectedRowKeys, onToggleRow, onToggleAll,
    sort, onSortChange, pagination, emptyState,
  } = props;

  // Per-column sort lives in the column headers (no top filter bar).
  // Controlled via sort/onSortChange when provided, else internal state.
  const [internalSort, setInternalSort] =
    React.useState<{ columnId: string; dir: "asc" | "desc" } | null>(null);
  const activeSort = sort ?? internalSort;
  const cycleSort = (columnId: string) => {
    if (onSortChange) { onSortChange(columnId); return; }
    setInternalSort((prev) =>
      prev?.columnId !== columnId ? { columnId, dir: "asc" }
        : prev.dir === "asc" ? { columnId, dir: "desc" }
        : null);
  };

  // Per-column header filters (single-select). columnId -> selected value.
  const [colFilter, setColFilter] = React.useState<Record<string, string>>({});
  const [openFilter, setOpenFilter] = React.useState<string | null>(null);

  const filteredRows = React.useMemo(() => {
    const active = columns.filter((c) => c.filterAccessor && colFilter[c.id]);
    if (active.length === 0) return rows;
    return rows.filter((r) => active.every((c) => c.filterAccessor!(r) === colFilter[c.id]));
  }, [rows, columns, colFilter]);

  const sortedRows = React.useMemo(() => {
    if (!activeSort) return filteredRows;
    const col = columns.find((c) => c.id === activeSort.columnId);
    if (!col?.sortAccessor) return filteredRows;
    const acc = col.sortAccessor;
    const dir = activeSort.dir === "asc" ? 1 : -1;
    return [...filteredRows].sort((a, b) => {
      const av = acc(a), bv = acc(b);
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }, [filteredRows, columns, activeSort]);

  // In-table section header removed suite-wide: the page-level PageHeader
  // already shows the title + count, so a header on the table was repetitive.
  // title/subtitle/count/headerActions/search props are still accepted for
  // back-compat but never rendered.
  const hasSectionHeader = false;

  const totalCols = columns.length + (selectable ? 1 : 0);

  const allSelected =
    selectable && rows.length > 0 && rows.every((r) => selectedRowKeys?.has(rowKey(r)));
  const someSelected =
    selectable && !allSelected && rows.some((r) => selectedRowKeys?.has(rowKey(r)));

  return (
    <div
      style={{
        backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-card)",
        boxShadow: "var(--elevation-xs)",
        overflow: "hidden",
      }}
    >
      {/* SECTION HEADER */}
      {hasSectionHeader && (
        <div
          style={{
            padding: "20px 24px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            gap: 16, borderBottom: "1px solid var(--border)",
          }}
        >
          <div style={{ minWidth: 0 }}>
            {title != null && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{
                  fontSize: 20, lineHeight: "28px", fontWeight: 600,
                  color: "var(--foreground)",
                }}>{title}</span>
                {count != null && (
                  <span style={{
                    padding: "4px 12px", borderRadius: "var(--radius-tag)",
                    backgroundColor: "var(--badge-success-bg)", border: "1px solid var(--badge-success-border)",
                    color: "var(--badge-success-text)", fontSize: 12, fontWeight: 500,
                    lineHeight: "18px",
                  }}>{`Entries ${count}`}</span>
                )}
              </div>
            )}
            {subtitle != null && (
              <div style={{
                fontSize: 14, lineHeight: "20px", color: "var(--muted-foreground)",
                marginTop: 4,
              }}>{subtitle}</div>
            )}
          </div>

          {headerActions != null && (
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
              {headerActions}
            </div>
          )}
        </div>
      )}

      {/* SCROLL WRAPPER + TABLE */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{
              backgroundColor: "var(--card)",
              borderBottom: "1px solid var(--border)",
            }}>
              {selectable && (
                <th style={{
                  height: 44, padding: "12px 24px", textAlign: "left",
                  width: 20 + 48, whiteSpace: "nowrap",
                }}>
                  <HeaderCheckbox
                    checked={!!allSelected}
                    indeterminate={someSelected}
                    onChange={() => onToggleAll?.()}
                  />
                </th>
              )}
              {columns.map((col) => {
                // All columns are left-aligned suite-wide (col.align ignored).
                const align: Align = "left";
                const isSorted = activeSort?.columnId === col.id;
                const filterActive = !!colFilter[col.id];
                return (
                  <th
                    key={col.id}
                    style={{
                      height: 44, padding: "12px 24px", textAlign: align,
                      fontSize: 12, lineHeight: "18px", fontWeight: 500,
                      color: "var(--muted-foreground)", whiteSpace: "nowrap",
                      letterSpacing: 0, width: col.width, position: "relative",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      {col.sortable ? (
                        <span
                          onClick={() => cycleSort(col.id)}
                          style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}
                        >
                          {col.header}
                          <ArrowDown
                            size={16}
                            style={{
                              opacity: isSorted ? 1 : 0.4,
                              transform: isSorted && activeSort?.dir === "asc" ? "rotate(180deg)" : "none",
                              transition: "transform 120ms ease",
                            }}
                          />
                        </span>
                      ) : (
                        col.header
                      )}
                      {col.filterAccessor && (
                        <button
                          aria-label={`Filter ${typeof col.header === "string" ? col.header : col.id}`}
                          onClick={() => setOpenFilter((o) => (o === col.id ? null : col.id))}
                          style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center",
                            width: 20, height: 20, padding: 0, border: "none", cursor: "pointer",
                            borderRadius: "var(--radius-tag)", backgroundColor: "transparent",
                            color: filterActive ? "#5B5BD6" : "var(--muted-foreground)",
                          }}
                        >
                          <ListFilter size={14} style={{ opacity: filterActive ? 1 : 0.6 }} />
                        </button>
                      )}
                    </span>
                    {openFilter === col.id && col.filterAccessor && (
                      <ColumnFilterMenu
                        values={Array.from(new Set(rows.map(col.filterAccessor).filter((v) => v != null && v !== ""))).sort()}
                        selected={colFilter[col.id] ?? null}
                        onSelect={(v) => {
                          setColFilter((f) => {
                            const next = { ...f };
                            if (v == null) delete next[col.id]; else next[col.id] = v;
                            return next;
                          });
                          setOpenFilter(null);
                        }}
                        onClose={() => setOpenFilter(null)}
                      />
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={totalCols} style={{
                  padding: 40, textAlign: "center",
                  color: "var(--muted-foreground)", fontSize: 14,
                }}>
                  {emptyState ?? "No records match the current filters."}
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => {
                const key = rowKey(row);
                const selected = selectedKey != null && selectedKey === key;
                const clickable = !!onRowClick;
                return (
                  <tr
                    key={key}
                    className={
                      "edge-table-row" +
                      (clickable ? " edge-clickable" : "") +
                      (selected ? " edge-row-selected" : "")
                    }
                    onClick={clickable ? () => onRowClick!(row) : undefined}
                    style={{
                      height: 56,
                      boxShadow: selected ? "inset 2px 0 0 var(--primary)" : undefined,
                    }}
                  >
                    {selectable && (
                      <td style={cellStyle("left")}>
                        <CheckboxCell
                          checked={!!selectedRowKeys?.has(key)}
                          onChange={() => onToggleRow?.(key)}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.id} style={cellStyle("left")}>
                        {col.cell(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION FOOTER */}
      {pagination && (
        <div style={{
          borderTop: "1px solid var(--border)", padding: "12px 24px", height: 64,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <PagerButton
            onClick={pagination.onPrev}
            disabled={pagination.page <= 1}
            icon={<ChevronLeft size={16} />}
            label="Previous"
          />
          <span style={{ fontSize: 14, color: "var(--muted-foreground)" }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <PagerButton
            onClick={pagination.onNext}
            disabled={pagination.page >= pagination.totalPages}
            label="Next"
            iconAfter={<ChevronRight size={16} />}
          />
        </div>
      )}
    </div>
  );
}

function cellStyle(align: Align): React.CSSProperties {
  return {
    // Crisp table spacing: px24 py12, 14px text, Gray200 row divider.
    padding: "12px 24px", borderBottom: "1px solid var(--border)",
    fontSize: 14, color: "var(--foreground)", verticalAlign: "middle",
    whiteSpace: "nowrap", textAlign: align,
  };
}

function PagerButton({ onClick, disabled, label, icon, iconAfter }: {
  onClick: () => void; disabled: boolean; label: string;
  icon?: React.ReactNode; iconAfter?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        height: 40, padding: "0 16px",
        backgroundColor: "var(--card)", border: "1px solid var(--border)",
        borderRadius: "var(--radius-button)", boxShadow: "var(--elevation-xs)",
        fontSize: 14, fontWeight: 600, color: "var(--foreground)",
        cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1,
        display: "inline-flex", alignItems: "center", gap: 8,
      }}
    >
      {icon}{label}{iconAfter}
    </button>
  );
}

/* ================================================================== */
/*  CELL-RECIPE KIT                                                     */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/*  Column header filter — single-select value list (per-column)       */
/* ------------------------------------------------------------------ */
function ColumnFilterMenu({ values, selected, onSelect, onClose }: {
  values: string[];
  selected: string | null;
  onSelect: (v: string | null) => void;
  onClose: () => void;
}) {
  return (
    <>
      <div onMouseDown={onClose} style={{ position: "fixed", inset: 0, zIndex: 90 }} />
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "absolute", top: "calc(100% + 4px)", left: 24, zIndex: 91,
          minWidth: 160, maxHeight: 264, overflowY: "auto",
          backgroundColor: "var(--card)", border: "1px solid var(--edge-gray-200)",
          borderRadius: "var(--radius-card)", boxShadow: "0 12px 32px rgba(16,24,40,0.12)",
          padding: 4, fontFamily: "'Figtree', sans-serif",
        }}
      >
        <FilterRow label="All" active={selected == null} onClick={() => onSelect(null)} />
        {values.map((v) => (
          <FilterRow key={v} label={v} active={selected === v} onClick={() => onSelect(v)} />
        ))}
      </div>
    </>
  );
}
function FilterRow({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <div
      className="edge-filter-row"
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
        height: 32, padding: "0 8px", borderRadius: "var(--radius-button)", cursor: "pointer",
        fontSize: 13, fontWeight: active ? 600 : 400, color: "var(--foreground)",
        textTransform: "none",
      }}
    >
      <span style={{ whiteSpace: "nowrap" }}>{label}</span>
      {active && <Check size={14} style={{ color: "#5B5BD6", flexShrink: 0 }} />}
    </div>
  );
}

export function TextCell({ primary, secondary }: {
  primary: React.ReactNode; secondary?: React.ReactNode;
}) {
  if (secondary == null) {
    return <span style={{ fontSize: 14, color: "var(--muted-foreground)" }}>{primary}</span>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{primary}</span>
      <span style={{ fontSize: 14, color: "var(--muted-foreground)" }}>{secondary}</span>
    </div>
  );
}

/**
 * Name cell — text only, no avatar. (Tables stay text/badge for consistency
 * across the suite; the `avatar` prop is accepted for back-compat but ignored.)
 */
export function LeadAvatarCell({ name, secondary }: {
  avatar?: string; name: string; secondary?: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
      <span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{name}</span>
      {secondary != null && (
        <span style={{ fontSize: 14, color: "var(--muted-foreground)" }}>{secondary}</span>
      )}
    </div>
  );
}

export function MonoCell({ id }: { id: React.ReactNode }) {
  return (
    <span style={{
      fontFamily: "ui-monospace, monospace", fontSize: 12,
      color: "var(--muted-foreground)", letterSpacing: 0.1,
    }}>{id}</span>
  );
}

export function BadgeListCell({ items, max = 3 }: {
  items: Array<{ label: string; family?: BadgeColorFamily; dot?: boolean }>;
  max?: number;
}) {
  const shown = items.slice(0, max);
  const overflow = items.length - shown.length;
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "nowrap" }}>
      {shown.map((it, i) => (
        <StatusBadge key={i} label={it.label} color={it.family ?? "gray"} dot={false} />
      ))}
      {overflow > 0 && <StatusBadge color="gray" label={`+${overflow}`} />}
    </div>
  );
}

export function ProgressTrendCell({ value, max, trend }: {
  value: number; max: number;
  trend?: { dir: "up" | "down"; label: string };
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{
        width: 120, height: 8, borderRadius: "var(--radius-tag)",
        backgroundColor: "var(--edge-gray-200)", overflow: "hidden", flexShrink: 0,
      }}>
        <div style={{
          width: `${pct}%`, height: "100%", backgroundColor: "var(--primary)",
        }} />
      </div>
      {trend && (
        <StatusBadge
          color={trend.dir === "up" ? "success" : "error"}
          label={trend.label}
          dot={false}
          icon={trend.dir === "up" ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
        />
      )}
    </div>
  );
}

export function ActionsCell({ actions }: {
  actions: Array<{ icon: React.ReactNode; onClick: () => void; label?: string }>;
}) {
  return (
    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
      {actions.map((a, i) => (
        <button
          key={i}
          aria-label={a.label}
          title={a.label}
          onClick={(e) => { e.stopPropagation(); a.onClick(); }}
          className="edge-actions-btn"
          style={{
            width: 28, height: 28, padding: 0,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            background: "transparent", border: "none",
            color: "var(--muted-foreground)", cursor: "pointer",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--foreground)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--muted-foreground)"; }}
        >
          {a.icon}
        </button>
      ))}
    </div>
  );
}

export function CheckboxCell({ checked, onChange }: {
  checked: boolean; onChange: () => void;
}) {
  return (
    <div
      role="checkbox"
      aria-checked={checked}
      onClick={(e) => { e.stopPropagation(); onChange(); }}
      style={{
        width: 20, height: 20, borderRadius: "var(--radius-tag)",
        border: checked ? "none" : "1px solid var(--border)",
        backgroundColor: checked ? "var(--primary)" : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", flexShrink: 0,
      }}
    >
      {checked && <Check size={14} color="var(--primary-foreground)" strokeWidth={3} />}
    </div>
  );
}
