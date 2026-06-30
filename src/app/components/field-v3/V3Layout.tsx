/**
 * V3 Layout — Brutalist. White bg. Text-only tab bar. No status bar.
 */
import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Suspense } from "react";
import { BG, TEXT, GRAY, LIGHT, MONO } from "./v3-tokens";

const tabs = [
  { path: "/field-v3", label: "THREAT" },
  { path: "/field-v3/tasks", label: "TASKS" },
  { path: "/field-v3/sitrep", label: "SITREP" },
  { path: "/field-v3/aar", label: "AAR" },
  { path: "/field-v3/log", label: "LOG" },
];

export function V3Layout() {
  const nav = useNavigate();
  const loc = useLocation();
  const isActive = (t: typeof tabs[0]) => t.path === "/field-v3" ? loc.pathname === "/field-v3" : loc.pathname.startsWith(t.path);

  return (
    <div style={{ backgroundColor: BG, height: "100vh", width: "100%", display: "flex", flexDirection: "column", maxWidth: 430, margin: "0 auto", overflow: "hidden" }}>
      <main style={{ flex: 1, overflow: "auto", WebkitOverflowScrolling: "touch" as any }}>
        <Suspense fallback={null}><Outlet /></Suspense>
      </main>
      <nav style={{ display: "flex", borderTop: `1px solid ${LIGHT}`, flexShrink: 0, paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        {tabs.map(t => (
          <button key={t.path} onClick={() => nav(t.path)} style={{
            flex: 1, height: 48, border: "none", background: "none", cursor: "pointer",
            fontFamily: MONO, fontSize: 12, fontWeight: isActive(t) ? 700 : 400,
            letterSpacing: "0.1em", color: isActive(t) ? TEXT : GRAY,
            borderTop: isActive(t) ? `2px solid ${TEXT}` : "2px solid transparent",
            marginTop: 0,
          }}>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
