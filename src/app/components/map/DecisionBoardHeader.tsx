/**
 * DecisionBoardHeader — Filters, lane group toggle, quick stats.
 */

import React from "react";
import { Search, Clock, Filter } from "lucide-react";
import { EdgeSelect } from "../shared/EdgeSelect";

const FG = "'Figtree', sans-serif";

export type LaneGroupFilter = "all" | "intel" | "strike";

export interface DecisionBoardHeaderProps {
  activeFilter: LaneGroupFilter;
  onFilterChange: (f: LaneGroupFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  severityFilter: string;
  onSeverityChange: (s: string) => void;
  pendingCount: number;
}

export function DecisionBoardHeader({
  activeFilter, onFilterChange,
  searchQuery, onSearchChange,
  severityFilter, onSeverityChange,
  pendingCount,
}: DecisionBoardHeaderProps) {
  return (
    <div style={{
      padding: "12px 16px",
      borderBottom: "1px solid var(--border)",
      backgroundColor: "var(--card-header-bg)",
      display: "flex", flexDirection: "column", gap: 8,
      fontFamily: FG,
    }}>
      {/* Row 1: Title + live + stats */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>Decision Board</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "var(--chart-green)", animation: "pulse 2s ease-in-out infinite" }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--chart-green)" }}>Auto-refresh</span>
        </span>
        <div style={{ flex: 1 }} />
        {/* Quick stats */}
        <StatPill icon={<Clock style={{ width: 9, height: 9 }} />} label={`${pendingCount} pending`} />
      </div>

      {/* Row 2: Filters */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {/* Lane group toggle */}
        <div style={{
          display: "flex", borderRadius: "var(--radius)",
          border: "1px solid var(--border)", overflow: "hidden",
        }}>
          {(["all", "intel", "strike"] as LaneGroupFilter[]).map(f => (
            <button
              key={f}
              onClick={() => onFilterChange(f)}
              style={{
                fontSize: 12, fontWeight: activeFilter === f ? 700 : 500, fontFamily: FG,
                padding: "4px 12px", border: "none", cursor: "pointer",
                backgroundColor: activeFilter === f ? "var(--foreground)" : "transparent",
                color: activeFilter === f ? "var(--background)" : "var(--muted-foreground)",
                transition: "background-color 150ms, color 150ms",
              }}
            >
              {f === "all" ? "All" : f === "intel" ? "Intel AI" : "Strike AI"}
            </button>
          ))}
        </div>

        {/* Severity */}
        <EdgeSelect
          value={severityFilter}
          onChange={onSeverityChange}
          options={[
            { label: "All Severity", value: "all" },
            "Critical", "High", "Medium", "Low",
          ]}
          height={26}
          width={140}
        />

        {/* Search */}
        <div style={{
          display: "flex", alignItems: "center", gap: 4,
          padding: "4px 8px", borderRadius: "var(--radius)",
          border: "1px solid var(--border)", backgroundColor: "var(--background)",
          flex: "0 1 200px",
        }}>
          <Search style={{ width: 10, height: 10, color: "var(--muted-foreground)", flexShrink: 0 }} />
          <input
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search by ID..."
            style={{
              fontSize: 12, fontFamily: FG, border: "none", outline: "none",
              backgroundColor: "transparent", color: "var(--foreground)",
              width: "100%",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function StatPill({ icon, label, color }: { icon: React.ReactNode; label: string; color?: string }) {
  const c = color || "var(--muted-foreground)";
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 4,
      padding: "4px 8px", borderRadius: 99,
      border: "1px solid var(--border)", backgroundColor: "var(--background)",
      fontSize: 12, fontWeight: 500, color: c, fontFamily: "'Figtree', sans-serif",
    }}>
      {icon}{label}
    </div>
  );
}
