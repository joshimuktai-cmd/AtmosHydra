/**
 * DashboardPage — landing for the two operational dashboards.
 *
 * Home view shows two cards (Threat · Assets). Selecting one mounts the
 * corresponding sub-dashboard inside the page shell. Each sub-dashboard
 * is extensive and mutually exclusive in focus.
 */

import React from "react";
import {
  ArrowRight, Search, AlertOctagon, PlaneTakeoff,
} from "lucide-react";
import { DashboardHeader } from "../dashboard/DashboardHeader";
import { ThreatDashboardPage } from "./ThreatDashboardPage";
import { AssetsDashboardPage } from "./AssetsDashboardPage";

const FG = "'Figtree', sans-serif";

type DashboardView = "home" | "threat" | "assets";

const DASHBOARD_CARDS: {
  id: Exclude<DashboardView, "home">;
  title: string;
  description: string;
  gradient: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "threat",
    title: "Threat Dashboard",
    description: "Theatre threat posture — lifecycle, classification, severity, hourly patterns, exposed sites, AAR outcomes and engagement effectiveness.",
    gradient: "linear-gradient(135deg, #7c2d12 0%, #c2410c 50%, #ea580c 100%)",
    icon: <AlertOctagon style={{ width: 28, height: 28, color: "white", opacity: 0.95 }} />,
  },
  {
    id: "assets",
    title: "Assets Dashboard",
    description: "UAS + C-UAS fleet posture — class mix, deployment, manufacturer concentration, capability gap matrix, fleet readiness and utilisation.",
    gradient: "linear-gradient(135deg, #064e3b 0%, #047857 50%, #059669 100%)",
    icon: <PlaneTakeoff style={{ width: 28, height: 28, color: "white", opacity: 0.95 }} />,
  },
];

/* ============================================================ */
/*  PAGE                                                          */
/* ============================================================ */
export function DashboardPage() {
  const [timeRange, setTimeRange] = React.useState("24h");
  const [view, setView] = React.useState<DashboardView>("home");

  /* ----- HOME (cards landing) ----- */
  if (view === "home") {
    return (
      <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
        <div style={{ padding: "24px 24px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            <span style={{ fontSize: "12px", color: "#64748b" }}>Dashboard</span>
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#101828", letterSpacing: "-0.02em", marginBottom: "4px" }}>
            Dashboard
          </h1>
          <p style={{ fontSize: "14px", color: "#64748b" }}>
            Two operational lenses — Threat posture and Asset readiness.
          </p>

          {/* Search */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "20px" }}>
            <div style={{ flex: 1, position: "relative" }}>
              <Search style={{ position: "absolute", left: 14, top: 11, width: 16, height: 16, color: "#64748b" }} />
              <input
                placeholder="Search dashboards"
                style={{
                  width: "100%", height: 40, borderRadius: "6px",
                  border: "1px solid #e2e8f0", backgroundColor: "#ffffff",
                  paddingLeft: 40, paddingRight: "16px",
                  fontSize: "14px", fontFamily: FG, color: "#101828",
                }}
              />
            </div>
          </div>
        </div>

        {/* Cards */}
        <div className="flex-1 overflow-y-auto" style={{ padding: "20px 24px" }}>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: "20px" }}>
            {DASHBOARD_CARDS.map((card) => (
              <button
                key={card.id}
                onClick={() => setView(card.id)}
                style={{
                  fontFamily: FG, textAlign: "left", cursor: "pointer",
                  border: "1px solid #e2e8f0", borderRadius: 2,
                  backgroundColor: "#ffffff", overflow: "hidden",
                  boxShadow: "0 1px 3px 0 rgba(16,24,40,0.06), 0 1px 2px 0 rgba(16,24,40,0.04)",
                  transition: "transform 200ms ease, box-shadow 200ms ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-3px)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 12px 0 rgba(16,24,40,0.10), 0 2px 4px 0 rgba(16,24,40,0.06)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 1px 3px 0 rgba(16,24,40,0.06), 0 1px 2px 0 rgba(16,24,40,0.04)";
                }}
              >
                {/* Hero */}
                <div style={{
                  height: 160, background: card.gradient,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{
                    position: "absolute", inset: 0, opacity: 0.08,
                    backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }} />
                  <div style={{
                    position: "absolute", width: 140, height: 140, borderRadius: "50%",
                    background: "rgba(255,255,255,0.12)", filter: "blur(50px)",
                    top: "30%", left: "50%", transform: "translate(-50%, -50%)",
                  }} />
                  {card.icon}
                </div>

                {/* Body */}
                <div style={{ padding: "16px 20px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "16px", fontWeight: 700, color: "#101828", letterSpacing: "-0.01em" }}>
                      {card.title}
                    </span>
                    <ArrowRight style={{ width: 16, height: 16, color: "#64748b", transform: "rotate(-45deg)" }} />
                  </div>
                  <p style={{ fontSize: "12px", color: "#64748b", lineHeight: "18px", margin: 0 }}>
                    {card.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ----- SUB-DASHBOARD VIEW ----- */
  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      <DashboardHeader
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        dashboardView={view}
        onDashboardViewChange={(v) => setView((v as DashboardView) ?? "home")}
      />

      <div className="flex-1 overflow-y-auto">
        <div style={{ padding: "20px 24px" }}>
          {view === "threat" && <ThreatDashboardPage />}
          {view === "assets" && <AssetsDashboardPage />}
        </div>
      </div>
    </div>
  );
}
