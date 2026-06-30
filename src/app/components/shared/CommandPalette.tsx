/**
 * CommandPalette — Global Cmd/Ctrl+K search/command palette.
 *
 * Searches across missions, threats, assets, reports, intel, and provides
 * navigation commands to all pages. Keyboard-navigable (arrow keys + Enter).
 *
 * All styling: CSS variables from theme.css. Typography: Figtree only. 4px grid.
 */

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import {
  Search, Target, AlertTriangle, Shield, FileText,
  LayoutDashboard, Map, Package, Settings, Radio,
  Radar, X, ArrowRight, Command,
  Bell,
} from "lucide-react";
import {
  missions, threats, assets, reports, intelObjects,
} from "../../data/mock-data";
import { useDrawer } from "../drawers/DrawerContext";

const FG = "'Figtree', sans-serif";

interface SearchResult {
  id: string;
  type: "mission" | "threat" | "asset" | "report" | "intel" | "page";
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  action: () => void;
}

function iconForType(type: string) {
  switch (type) {
    case "mission": return <Target style={{ width: 14, height: 14, color: "var(--chart-indigo)" }} />;
    case "threat": return <AlertTriangle style={{ width: 14, height: 14, color: "var(--chart-red)" }} />;
    case "asset": return <Shield style={{ width: 14, height: 14, color: "var(--chart-green)" }} />;
    case "report": return <FileText style={{ width: 14, height: 14, color: "var(--chart-blue)" }} />;
    case "intel": return <Radio style={{ width: 14, height: 14, color: "var(--chart-cyan)" }} />;
    default: return <Search style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />;
  }
}

const PAGES: { label: string; path: string; icon: React.ReactNode }[] = [
  { label: "Dashboard", path: "/", icon: <LayoutDashboard style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} /> },
  { label: "Map", path: "/map", icon: <Map style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} /> },
  { label: "Reports", path: "/intelligence", icon: <Radio style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} /> },
  { label: "Missions", path: "/missions", icon: <Target style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} /> },
  { label: "Catalogue", path: "/catalog", icon: <Package style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} /> },
  { label: "Notifications", path: "/notifications", icon: <Bell style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} /> },
  { label: "Settings", path: "/settings", icon: <Settings style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} /> },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { openDrawer } = useDrawer();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Build search results
  const results: SearchResult[] = React.useMemo(() => {
    const q = query.toLowerCase().trim();
    const items: SearchResult[] = [];

    if (q === "") {
      // Show pages as quick nav
      PAGES.forEach((p) => {
        items.push({
          id: `page-${p.path}`,
          type: "page",
          icon: p.icon,
          label: `Go to ${p.label}`,
          sublabel: p.path,
          action: () => { navigate(p.path); onClose(); },
        });
      });
      return items;
    }

    // Search missions
    missions
      .filter((m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((m) => {
        items.push({
          id: m.id,
          type: "mission",
          icon: iconForType("mission"),
          label: m.name,
          sublabel: `${m.id} — ${m.status}`,
          action: () => { openDrawer("mission-detail", m.id); onClose(); },
        });
      });

    // Search threats
    threats
      .filter((t) => t.id.toLowerCase().includes(q) || t.threat_id.toLowerCase().includes(q) || t.classification.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((t) => {
        items.push({
          id: t.id,
          type: "threat",
          icon: iconForType("threat"),
          label: `Threat ${t.threat_id}`,
          sublabel: `${t.classification} — ${t.status}`,
          action: () => { openDrawer("threat-detail", t.id); onClose(); },
        });
      });

    // Search assets
    assets
      .filter((a) => a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((a) => {
        items.push({
          id: a.id,
          type: "asset",
          icon: iconForType("asset"),
          label: a.name,
          sublabel: `${a.id} — ${a.readiness}`,
          action: () => { openDrawer("asset-detail", a.id); onClose(); },
        });
      });

    // Search reports
    reports
      .filter((r) => r.title.toLowerCase().includes(q) || r.reportId.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((r) => {
        items.push({
          id: r.id,
          type: "report",
          icon: iconForType("report"),
          label: r.title,
          sublabel: `${r.reportId} — ${r.type}`,
          action: () => { openDrawer("report-detail", r.id); onClose(); },
        });
      });

    // Search intel
    intelObjects
      .filter((i) => i.intel_id.toLowerCase().includes(q) || i.description.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((i) => {
        items.push({
          id: i.id,
          type: "intel",
          icon: iconForType("intel"),
          label: i.intel_id,
          sublabel: i.description.slice(0, 60),
          action: () => { openDrawer("intel-detail", i.id); onClose(); },
        });
      });

    // Search pages
    PAGES
      .filter((p) => p.label.toLowerCase().includes(q))
      .forEach((p) => {
        items.push({
          id: `page-${p.path}`,
          type: "page",
          icon: p.icon,
          label: `Go to ${p.label}`,
          sublabel: p.path,
          action: () => { navigate(p.path); onClose(); },
        });
      });

    return items;
  }, [query, navigate, openDrawer, onClose]);

  // Keep selected index in bounds
  useEffect(() => {
    if (selectedIndex >= results.length) {
      setSelectedIndex(Math.max(0, results.length - 1));
    }
  }, [results.length, selectedIndex]);

  // Scroll selected item into view
  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const item = container.children[selectedIndex] as HTMLElement | undefined;
    if (item) {
      item.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  // Key handler
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[selectedIndex]) {
        results[selectedIndex].action();
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }, [results, selectedIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 flex items-start justify-center"
      style={{ zIndex: 100, fontFamily: FG }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--backdrop-heavy)" }}
      />

      {/* Palette */}
      <div
        style={{
          position: "relative",
          marginTop: 120,
          width: 540,
          maxHeight: 440,
          backgroundColor: "var(--card)",
          borderRadius: "var(--radius-card)",
          boxShadow: "var(--elevation-md), 0 0 0 1px var(--border)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        onKeyDown={handleKeyDown}
      >
        {/* Search input row */}
        <div
          className="flex items-center"
          style={{
            padding: "var(--space-3) var(--space-4)",
            gap: "var(--space-3)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <Search style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search missions, threats, assets, pages…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              background: "none",
              fontFamily: FG,
              fontSize: "var(--text-base)",
              color: "var(--foreground)",
              lineHeight: "24px",
            }}
          />
          <div
            className="flex items-center shrink-0"
            style={{
              padding: "var(--space-1) var(--space-2)",
              borderRadius: "var(--radius)",
              backgroundColor: "var(--muted)",
              gap: "var(--space-1)",
            }}
          >
            <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", fontWeight: 500 }}>
              ESC
            </span>
          </div>
        </div>

        {/* Results */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto"
          style={{ padding: "var(--space-2)" }}
        >
          {results.length === 0 ? (
            <div
              className="flex items-center justify-center"
              style={{
                padding: "var(--space-8)",
                color: "var(--muted-foreground)",
                fontSize: "var(--text-sm)",
                fontFamily: FG,
              }}
            >
              No results for "{query}"
            </div>
          ) : (
            results.map((r, idx) => (
              <button
                key={r.id}
                className="flex items-center w-full text-left transition-colors"
                style={{
                  padding: "var(--space-2) var(--space-3)",
                  gap: "var(--space-3)",
                  borderRadius: "var(--radius)",
                  border: "none",
                  cursor: "pointer",
                  backgroundColor: idx === selectedIndex ? "var(--secondary)" : "transparent",
                  fontFamily: FG,
                }}
                onClick={() => r.action()}
                onMouseEnter={() => setSelectedIndex(idx)}
              >
                <div className="shrink-0">{r.icon}</div>
                <div className="flex-1 min-w-0">
                  <div
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: 500,
                      color: "var(--foreground)",
                      fontFamily: FG,
                      lineHeight: "20px",
                    }}
                    className="truncate"
                  >
                    {r.label}
                  </div>
                  <div
                    style={{
                      fontSize: "var(--text-2xs)",
                      color: "var(--muted-foreground)",
                      fontFamily: FG,
                      lineHeight: "16px",
                    }}
                    className="truncate"
                  >
                    {r.sublabel}
                  </div>
                </div>
                {idx === selectedIndex && (
                  <ArrowRight style={{ width: 12, height: 12, color: "var(--muted-foreground)", flexShrink: 0 }} />
                )}
              </button>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div
          className="flex items-center"
          style={{
            padding: "var(--space-2) var(--space-4)",
            gap: "var(--space-4)",
            borderTop: "1px solid var(--border)",
            backgroundColor: "var(--secondary)",
          }}
        >
          <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
            ↑↓ Navigate
          </span>
          <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
            ↵ Open
          </span>
          <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>
            ESC Close
          </span>
        </div>
      </div>
    </div>
  );
}