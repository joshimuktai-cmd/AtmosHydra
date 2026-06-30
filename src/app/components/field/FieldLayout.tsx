import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Suspense } from "react";
import {
  Target,
  MapPin,
  FileText,
  Menu,
  X,
  Signal,
  User,
  Bell,
  Wifi,
  FileEdit,
  HelpCircle,
  LogOut,
  Headphones,
  ArrowLeft,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

const fieldTabs = [
  { path: "/field", label: "Missions", icon: Target, matchAlso: ["/field/missions"] },
  { path: "/field/reports", label: "Reports", icon: FileText },
  { path: "/field/map", label: "Map", icon: MapPin },
];

/* ---- Inner-page route config (back button + title header) ---- */
interface InnerRoute {
  match: (path: string) => boolean;
  title: string | ((path: string) => string);
  backTo: string;
}

const innerRoutes: InnerRoute[] = [
  {
    match: (p) => /^\/field\/missions\/[^/]+$/.test(p),
    title: "Mission Detail",
    backTo: "/field",
  },
  {
    match: (p) => p === "/field/comms",
    title: "Comms / PTT",
    backTo: "/field",
  },
];

function getInnerRoute(pathname: string): InnerRoute | null {
  return innerRoutes.find((r) => r.match(pathname)) || null;
}

/* ---- Hamburger Menu Panel ---- */
function HamburgerMenu({ open, onClose, onNavigate }: { open: boolean; onClose: () => void; onNavigate: (path: string) => void }) {
  if (!open) return null;

  const menuItems = [
    { icon: User, label: "Operator Profile", sublabel: "Opr. Vikram Nair · Active session" },
    { icon: Bell, label: "Notifications", sublabel: "3 unread", action: () => onNavigate("/field/notifications") },
    { icon: Wifi, label: "Connectivity & Sync", sublabel: "Last sync: 08:22:15 Z · 0 pending" },
    { icon: Headphones, label: "Comms / PTT", action: () => onNavigate("/field/comms") },
    { icon: FileEdit, label: "Drafts", sublabel: "2 saved" },
    { icon: HelpCircle, label: "Help / SOP" },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 100,
          backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)",
        }}
      />
      {/* Panel */}
      <div
        style={{
          position: "fixed", top: 0, left: 0, bottom: 0, width: 280, zIndex: 101,
          backgroundColor: "var(--card)", borderRight: "1px solid var(--border)",
          display: "flex", flexDirection: "column", fontFamily: FG,
          animation: "slideIn 200ms ease-out",
        }}
      >
        <style>{`@keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }`}</style>

        {/* Menu header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", borderBottom: "1px solid var(--border)" }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>Atmos Hydra</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>Field Operator Console</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted-foreground)", padding: 4 }}>
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {/* Menu items */}
        <div style={{ flex: 1, padding: "8px 0", overflowY: "auto" }}>
          {menuItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <button
                key={i}
                onClick={() => { item.action?.(); onClose(); }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 16px", border: "none", background: "none",
                  cursor: "pointer", fontFamily: FG, textAlign: "left",
                }}
              >
                <Icon style={{ width: 18, height: 18, color: "var(--muted-foreground)", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{item.label}</div>
                  {item.sublabel && <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 0 }}>{item.sublabel}</div>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Session / Sign out */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", letterSpacing: "0.04em" }}>Session</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.4 }}>
            Sign out if you are handing this device to someone else or ending your shift.
          </div>
          <button
            onClick={onClose}
            style={{
              width: "100%", padding: "12px 0", border: "1px solid var(--border)",
              borderRadius: "var(--radius, 4px)", backgroundColor: "var(--background)",
              color: "var(--foreground)", fontSize: 12, fontWeight: 600, fontFamily: FG,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}
          >
            <LogOut style={{ width: 14, height: 14 }} /> Sign out
          </button>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
            Atmos Hydra AOS v0.1.0 — Jalandhar Sector
          </div>
        </div>
      </div>
    </>
  );
}

/* ---- Inner Page Header (back + title) ---- */
function InnerHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        flexShrink: 0,
      }}
    >
      <button
        onClick={onBack}
        style={{
          background: "none", border: "none", cursor: "pointer",
          padding: 4, color: "var(--foreground)", display: "flex",
          alignItems: "center", justifyContent: "center",
          borderRadius: "var(--radius, 4px)",
        }}
      >
        <ArrowLeft style={{ width: 20, height: 20 }} />
      </button>
      <span style={{
        fontSize: 16, fontWeight: 700, color: "var(--foreground)",
        fontFamily: FG, flex: 1,
      }}>
        {title}
      </span>
      {/* Connection status */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Signal style={{ width: 14, height: 14, color: "var(--chart-green)" }} />
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--chart-green)", fontWeight: 600 }}>
          Connected
        </span>
      </div>
    </header>
  );
}

/* ---- Main Header (hamburger + sector) ---- */
function MainHeader({ onMenuOpen }: { onMenuOpen: () => void }) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--card)",
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          onClick={onMenuOpen}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--foreground)", display: "flex" }}
        >
          <Menu style={{ width: 20, height: 20 }} />
        </button>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.02em" }}>
            Jalandhar Sector
          </span>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            Opr. Vikram Nair
          </span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Signal style={{ width: 14, height: 14, color: "var(--chart-green)" }} />
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--chart-green)", fontWeight: 600 }}>
          Connected
        </span>
      </div>
    </header>
  );
}

export function FieldLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const innerRoute = getInnerRoute(location.pathname);
  const isInnerPage = innerRoute !== null;

  const isActive = (tab: typeof fieldTabs[number]) => {
    if (tab.path === "/field") {
      return location.pathname === "/field" || location.pathname.startsWith("/field/missions") || location.pathname === "/field/task";
    }
    return location.pathname.startsWith(tab.path);
  };

  const resolvedTitle = innerRoute
    ? typeof innerRoute.title === "function"
      ? innerRoute.title(location.pathname)
      : innerRoute.title
    : "";

  return (
    <div
      style={{
        fontFamily: FG,
        backgroundColor: "var(--background)",
        height: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        maxWidth: 430,
        margin: "0 auto",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Hamburger Menu */}
      <HamburgerMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={(path) => { navigate(path); setMenuOpen(false); }} />

      {/* Header — switches based on inner vs top-level page */}
      {isInnerPage ? (
        <InnerHeader title={resolvedTitle} onBack={() => navigate(innerRoute!.backTo)} />
      ) : (
        <MainHeader onMenuOpen={() => setMenuOpen(true)} />
      )}

      {/* Content Area */}
      <main style={{ flex: 1, overflow: "auto", WebkitOverflowScrolling: "touch" }}>
        <Suspense fallback={<div style={{ flex: 1, backgroundColor: "var(--background)" }} />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Bottom Tab Bar — hidden on inner pages */}
      {!isInnerPage && (
        <nav
          style={{
            display: "flex",
            alignItems: "stretch",
            borderTop: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            flexShrink: 0,
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          {fieldTabs.map((tab) => {
            const active = isActive(tab);
            const Icon = tab.icon;
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  padding: "12px 0",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  color: active ? "var(--foreground)" : "var(--muted-foreground)",
                  fontFamily: FG,
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  letterSpacing: "0.02em",
                  position: "relative",
                  transition: "color 150ms ease",
                }}
              >
                {active && (
                  <div style={{ position: "absolute", top: 0, left: "25%", right: "25%", height: 2, backgroundColor: "var(--foreground)", borderRadius: "0 0 2px 2px" }} />
                )}
                <Icon style={{ width: 20, height: 20 }} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
