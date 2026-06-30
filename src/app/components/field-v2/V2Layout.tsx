/**
 * V2Layout — C-UAS Operator App shell.
 * 5 tabs: THREAT, TASKS, SITREP, AAR, LOG
 * Persistent status bar (36px) + screen header (56px) + tab bar.
 */

import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Suspense } from "react";
import { AlertTriangle, CheckSquare, FileText, Clipboard, List } from "lucide-react";
import { C, FONT_FAMILY, S, T } from "./tokens";
import { threats2, tasks2, sitreps2, MISSION_NAME, elapsedStr } from "./mock-data-v2";

const tabs = [
  { path: "/field-v2",         label: "THREAT", icon: AlertTriangle },
  { path: "/field-v2/tasks",   label: "TASKS",  icon: CheckSquare },
  { path: "/field-v2/sitrep",  label: "SITREP", icon: FileText },
  { path: "/field-v2/aar",     label: "AAR",    icon: Clipboard },
  { path: "/field-v2/log",     label: "LOG",    icon: List },
];

export function V2Layout() {
  const navigate = useNavigate();
  const loc = useLocation();

  const activeThreats = threats2.filter(t => t.level === "hostile" && t.status !== "neutralized").length;
  const overdueTasks = tasks2.filter(t => t.status === "overdue").length;
  const lastSitrep = sitreps2[0];
  const isOnline = true;

  const isActive = (tab: typeof tabs[0]) => {
    if (tab.path === "/field-v2") return loc.pathname === "/field-v2";
    return loc.pathname.startsWith(tab.path);
  };

  return (
    <div style={{ fontFamily: FONT_FAMILY, backgroundColor: C.surfaceGray, height: "100vh", width: "100%", display: "flex", flexDirection: "column", maxWidth: 430, margin: "0 auto", position: "relative", overflow: "hidden" }}>

      {/* ── Persistent Status Bar (36px) ── */}
      <div style={{ height: 36, backgroundColor: C.navy, display: "flex", alignItems: "center", padding: `0 ${S.edge}px`, gap: 8, flexShrink: 0 }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.7)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{MISSION_NAME}</span>
        <span style={{
          display: "inline-flex", alignItems: "center", padding: "4px 8px", borderRadius: 10,
          backgroundColor: activeThreats > 0 ? C.threatRed : "#4B5563",
          color: C.white, fontSize: 12, fontWeight: 700, gap: 4,
        }}>
          <AlertTriangle style={{ width: 10, height: 10 }} /> {activeThreats}
        </span>
        <span style={{ fontSize: 12, fontWeight: 500, color: isOnline ? "rgba(255,255,255,0.5)" : C.warningAmber }}>
          {isOnline ? "SYNCED" : "OFFLINE"}
        </span>
      </div>

      {/* ── Content ── */}
      <main style={{ flex: 1, overflow: "auto", WebkitOverflowScrolling: "touch" as any }}>
        <Suspense fallback={<div style={{ flex: 1, backgroundColor: C.surfaceGray }} />}>
          <Outlet />
        </Suspense>
      </main>

      {/* ── Bottom Tab Bar (always visible) ── */}
      <nav style={{ display: "flex", alignItems: "stretch", borderTop: `1px solid ${C.border}`, backgroundColor: C.white, flexShrink: 0, paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        {tabs.map((tab) => {
          const active = isActive(tab);
          const Icon = tab.icon;
          const hasBadge = (tab.label === "THREAT" && activeThreats > 0) || (tab.label === "TASKS" && overdueTasks > 0);
          const badgeColor = tab.label === "THREAT" ? C.threatRed : C.warningAmber;
          return (
            <button key={tab.path} onClick={() => navigate(tab.path)} style={{
              flex: 1, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: 4, padding: "12px 0",
              border: "none", background: "none", cursor: "pointer",
              color: active ? C.navy : C.textSecondary,
              fontFamily: FONT_FAMILY, fontSize: 12, fontWeight: active ? 700 : 500,
              letterSpacing: "0.04em",
              position: "relative",
            }}>
              {active && <div style={{ position: "absolute", top: 0, left: "15%", right: "15%", height: 3, backgroundColor: C.navy, borderRadius: "0 0 2px 2px" }} />}
              <div style={{ position: "relative" }}>
                <Icon style={{ width: 20, height: 20 }} />
                {hasBadge && <div style={{ position: "absolute", top: -3, right: -6, width: 8, height: 8, borderRadius: "50%", backgroundColor: badgeColor, border: "1.5px solid white" }} />}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
