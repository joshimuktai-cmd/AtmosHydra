import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Suspense, useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  MapPin,
  Target,
  Database,
  Settings,
  User,
  Globe,
  Sparkles,
  Archive,
  Bell,
  PlaneTakeoff,
  FlaskConical,
  Route,
  Crosshair,
  Radio,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Cable,
  Activity,
  Lock,
  ShieldCheck,
  CalendarClock,
  Users,
  LifeBuoy,
} from "lucide-react";
import type { OperatorRole } from "../../data/engagement";
import svgPaths from "../../../imports/svg-73k0j9s2pa";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/tooltip";
import { currentUser } from "../../data/mock-data";
import { DrawerHost } from "../drawers/DrawerHost";
import { SidebarProvider, useSidebar } from "./SidebarContext";
import { useDrawer } from "../drawers/DrawerContext";
import { useRBAC } from "../shared/RBACContext";
import { useOperator } from "../operator/OperatorContext";
import { cuasInventory } from "../../data/edge-atmos-pilot";
import { CommandPalette } from "../shared/CommandPalette";
import { KeyboardShortcuts } from "../shared/KeyboardShortcuts";
import { GlobalAlertsHost } from "../shared/GlobalAlertsHost";
import type { UserRole } from "../../data/mock-data";

/**
 * Sidebar nav — Atmos Web spec §9.1 modules + cross-cutting layers.
 *
 * Map · Tasks · Catalogue · Inventory · Sensors · Reports
 * (Notifications + Settings are cross-cutting, kept below the divider.)
 *
 * Task Flight Planner is hidden from primary nav — out of Phase 1 scope
 * (Web §4.2). The route stays accessible at /task-flight-planner.
 */
/**
 * `restrictedToRoles` follows Atmos Web spec §6 / §4.2:
 *   - Dashboard: oversight rollup, Pilot Admin / Supervisor only
 *   - Settings:  configuration, Pilot Admin only
 *   - Audit log export gated by `audit.export`, but the page itself is
 *     restricted to Supervisor / Pilot Admin (operators do not browse audit).
 */
// Catalog is the unified hub for Types + Inventory. Admin is the unified
// hub for Configurations + Integrations. Planning is a Phase-2 placeholder
// surfaced as a locked nav item so operators see what's coming.
type NavItem = {
  path: string;
  label: string;
  icon: typeof MapPin;
  restrictedToRoles?: OperatorRole[];
  locked?: boolean;     // Force locked state regardless of role (Phase-2 modules)
  children?: Array<{ path: string; label: string }>;
};

// Primary navigation — order + lock states follow the final EDGE sidebar spec.
const navItems: NavItem[] = [
  { path: "/atmos-ai",  label: "Atmos AI",  icon: Sparkles, locked: true },
  { path: "/map",       label: "Map",       icon: MapPin },
  { path: "/tasks",     label: "Tasks",     icon: Crosshair },
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, locked: true },
  { path: "/planning",  label: "Planning",  icon: CalendarClock, locked: true },
  { path: "/reports",   label: "Reports",   icon: Archive },
  // Catalog — collapsible group. Models = type catalogues (sensors /
  // UAS / CUAS). Inventory = deployed instances + vital areas / points.
  {
    path: "/catalog", label: "Catalogue", icon: Database,
    children: [
      { path: "/catalog/types",     label: "Models" },
      { path: "/catalog/inventory", label: "Inventory" },
    ],
  },
  { path: "/directory", label: "Directory", icon: Users, locked: true },
];

// Utility group — pinned to the bottom of the rail, above the user profile.
// Admin hub stays reachable via direct URL (/admin); audit via /audit.
const bottomNavItems: NavItem[] = [
  { path: "/notifications", label: "Notifications", icon: Bell },
  { path: "/support",  label: "Support",  icon: LifeBuoy, locked: true },
  { path: "/settings", label: "Settings", icon: Settings, locked: true },
];

// Product switching happens via LauncherPage at /launch (reachable by clicking
// the sidebar logo).

/** Two-letter avatar initials from the last two name tokens (skips rank prefix). */
function initials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean).slice(-2);
  return parts.map((p) => (p.replace(/[^A-Za-z]/g, "")[0] || "")).join("").toUpperCase() || "U";
}

export function AppLayout() {
  return (
    <SidebarProvider>
      <AppLayoutInner />
    </SidebarProvider>
  );
}

function AppLayoutInner() {
  const navigate = useNavigate();
  const location = useLocation();
  const { collapsed, setCollapsed } = useSidebar();
  const { closeDrawer, drawer } = useDrawer();
  const { currentRole, setRole } = useRBAC();
  const { identity: opIdentity, setRole: setOpRole } = useOperator();
  const [showPerspectiveMenu, setShowPerspectiveMenu] = useState(false);
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  // Track which expandable nav groups are open. Open by default when the
  // current route lives under that group.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const goKeyRef = useRef(false);
  const goTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- Global keyboard shortcuts ---- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;

      // Cmd/Ctrl+K → Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdPaletteOpen((p) => !p);
        return;
      }

      // ESC → close drawer, palette, or shortcuts
      if (e.key === "Escape") {
        if (cmdPaletteOpen) { setCmdPaletteOpen(false); return; }
        if (shortcutsOpen) { setShortcutsOpen(false); return; }
        if (showRoleMenu) { setShowRoleMenu(false); return; }
        if (drawer.isOpen) { closeDrawer(); return; }
      }

      // Skip shortcuts when typing in inputs
      if (isInput) return;

      // ? → Show keyboard shortcuts
      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setShortcutsOpen((p) => !p);
        return;
      }

      // G + letter → Go-to navigation
      if (e.key === "g" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        goKeyRef.current = true;
        if (goTimerRef.current) clearTimeout(goTimerRef.current);
        goTimerRef.current = setTimeout(() => { goKeyRef.current = false; }, 800);
        return;
      }

      if (goKeyRef.current) {
        goKeyRef.current = false;
        if (goTimerRef.current) clearTimeout(goTimerRef.current);
        const navMap: Record<string, string> = {
          d: "/", m: "/map", t: "/missions", c: "/catalog", r: "/reports", e: "/atmos-ai", j: "/directory", s: "/settings",
        };
        const path = navMap[e.key];
        if (path) {
          e.preventDefault();
          navigate(path);
          return;
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [cmdPaletteOpen, shortcutsOpen, showRoleMenu, drawer.isOpen, closeDrawer, navigate]);

  const ROLES: UserRole[] = ["Command Planner", "Command Authority"];

  // Renders one sidebar entry (used for both the primary and the bottom
  // utility group). Handles lock state, the collapsed tooltip, and the
  // expandable Catalogue group.
  const renderNavItem = (item: NavItem) => {
    const hasChildren = !!item.children && item.children.length > 0;
    // A group parent (e.g. Catalogue) never highlights — the active child
    // (Models / Inventory) carries the highlight instead.
    const isActive =
      item.path === "/"
        ? location.pathname === "/"
        : hasChildren
          ? false
          : location.pathname.startsWith(item.path);
    const Icon = item.icon;
    const locked = !!item.locked
      || !!(item.restrictedToRoles && !item.restrictedToRoles.includes(opIdentity.role));
    // Auto-open when the current route is under this group.
    const groupOpen = hasChildren
      && (openGroups[item.path] ?? location.pathname.startsWith(item.path));

    const btn = (
      <button
        key={item.path}
        onClick={() => {
          if (hasChildren && !collapsed) {
            setOpenGroups((g) => ({ ...g, [item.path]: !(g[item.path] ?? location.pathname.startsWith(item.path)) }));
            return;
          }
          navigate(item.path);
        }}
        className={`flex items-center w-full transition-all duration-150 ${collapsed ? "justify-center" : ""}`}
        style={{
          gap: "var(--space-3)",
          padding: collapsed ? "var(--space-3)" : "var(--space-3)",
          fontSize: "var(--text-sm)",
          fontFamily: "'Figtree', sans-serif",
          fontWeight: isActive ? 600 : "var(--font-weight-normal)" as any,
          letterSpacing: "-0.01em",
          borderRadius: "var(--radius-button)",
          backgroundColor: isActive ? "var(--edge-indigo-100)" : "transparent",
          color: locked
            ? "var(--muted-foreground)"
            : (isActive ? "var(--foreground)" : "var(--sidebar-foreground)"),
          border: "none",
          cursor: "pointer",
          transform: "translateX(0)",
          opacity: locked ? 0.7 : 1,
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = "var(--sidebar-primary)";
            e.currentTarget.style.transform = "translateX(2px)";
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.transform = "translateX(0)";
          }
        }}
      >
        <Icon style={{ width: 20, height: 20, flexShrink: 0 }} />
        {!collapsed && (
          <span className="flex-1 text-left truncate">{item.label}</span>
        )}
        {!collapsed && locked && (
          <Lock style={{ width: 12, height: 12, opacity: 0.7, flexShrink: 0 }} />
        )}
        {!collapsed && hasChildren && !locked && (
          groupOpen
            ? <ChevronUp   style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.7 }} />
            : <ChevronDown style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.7 }} />
        )}
      </button>
    );

    const tooltipLabel = locked
      ? (item.locked
          ? `${item.label} · coming in Phase 2`
          : `${item.label} · restricted to ${item.restrictedToRoles!.map(humanRoleShort).join(" / ")}`)
      : item.label;

    if (collapsed) {
      return (
        <Tooltip key={item.path}>
          <TooltipTrigger asChild>{btn}</TooltipTrigger>
          <TooltipContent side="right">
            <span>{tooltipLabel}</span>
          </TooltipContent>
        </Tooltip>
      );
    }

    // Expandable group — render parent + indented children list.
    if (hasChildren) {
      return (
        <div key={item.path}>
          {btn}
          {groupOpen && (
            <div style={{
              display: "flex", flexDirection: "column",
              gap: 4, padding: "4px 0 4px 36px",
            }}>
              {item.children!.map((child) => {
                const childActive = location.pathname.startsWith(child.path);
                return (
                  <button
                    key={child.path}
                    onClick={() => navigate(child.path)}
                    style={{
                      display: "flex", alignItems: "center",
                      padding: "8px 12px",
                      border: "none",
                      borderRadius: "var(--radius-button)",
                      backgroundColor: childActive ? "var(--edge-indigo-100)" : "transparent",
                      color: childActive ? "var(--foreground)" : "var(--sidebar-foreground)",
                      fontFamily: "'Figtree', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: childActive ? 600 : "var(--font-weight-normal)" as any,
                      textAlign: "left",
                      cursor: "pointer",
                      transition: "background-color 120ms ease",
                    }}
                    onMouseEnter={(e) => { if (!childActive) e.currentTarget.style.backgroundColor = "var(--sidebar-primary)"; }}
                    onMouseLeave={(e) => { if (!childActive) e.currentTarget.style.backgroundColor = "transparent"; }}
                  >
                    {child.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return <div key={item.path}>{btn}</div>;
  };

  return (
    <div className="flex h-screen w-full overflow-hidden" style={{ fontFamily: "'Figtree', sans-serif", backgroundColor: "var(--background)" }}>
      {/* Sidebar */}
      <aside
        className={`flex flex-col shrink-0 transition-all duration-200 ${
          collapsed ? "w-[48px]" : "w-[200px]"
        }`}
        style={{
          borderRight: "1px solid var(--sidebar-border)",
          backgroundColor: "var(--sidebar)",
        }}
      >
        {/* Logo — matches Figma sidebar spec; click returns to the suite launcher */}
        <div onClick={() => navigate("/launch")} title="Atmos Suite"
          className="flex items-center shrink-0" style={{ padding: collapsed ? "var(--space-4) var(--space-3)" : "var(--space-6) var(--space-4) var(--space-4) var(--space-5)", gap: "var(--space-3)", cursor: "pointer" }}>
          <div className="flex items-center justify-center shrink-0" style={{ width: collapsed ? 24 : 32, height: collapsed ? 24 : 32, backgroundColor: "var(--primary)", borderRadius: "var(--radius-tag)" }}>
            <svg width={collapsed ? 16 : 21} height={collapsed ? 16 : 21} viewBox="0 0 25.2427 25.2427" fill="none" preserveAspectRatio="xMidYMid meet">
              <path d="M6.31055 6.31055L0 6.31055L6.31055 0L12.6211 0L12.6211 6.31055L6.31055 12.6211L6.31055 6.31055Z" fill="var(--background)" />
              <path d="M6.31055 18.9319L0 18.9319L6.31055 12.6214L12.6211 12.6214L12.6211 18.9319L6.31055 25.2425L6.31055 18.9319Z" fill="var(--background)" />
              <path d="M18.9319 6.31055L12.6214 6.31055L18.9319 0L25.2425 0L25.2425 6.31055L18.9319 12.6211L18.9319 6.31055Z" fill="var(--background)" />
              <path d="M18.9319 18.9319L12.6214 18.9319L18.9319 12.6214L25.2425 12.6214L25.2425 18.9319L18.9319 25.2425L18.9319 18.9319Z" fill="var(--background)" />
            </svg>
          </div>
          {!collapsed && (
            <div className="flex flex-col" style={{ gap: 0 }}>
              <span style={{ color: "var(--foreground)", fontWeight: 800, fontSize: 15, lineHeight: 1.0, letterSpacing: "0.01em" }}>ATMOS</span>
              <span style={{ color: "var(--foreground)", fontWeight: 600, fontSize: 12, lineHeight: 1.05, letterSpacing: "0.22em" }}>HYDRA</span>
            </div>
          )}
        </div>

        <Separator />

        {/* Navigation */}
        <nav className="flex-1 flex flex-col overflow-y-auto" style={{ padding: collapsed ? "var(--space-1)" : "var(--space-3)", gap: "var(--space-1)" }}
        >
          {navItems.map(renderNavItem)}
          {/* Spacer pushes the utility group (Notifications / Support / Settings)
              to the bottom of the rail, per the final EDGE sidebar spec. */}
          <div style={{ flex: "1 1 auto", minHeight: 16 }} />
          {bottomNavItems.map(renderNavItem)}
        </nav>

        <Separator />

        {/* User profile (EDGE sidebar spec) + collapse handle */}
        <div style={{ padding: "var(--space-2) var(--space-1)" }}>
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 8,
              padding: 8, border: "none", background: "none", cursor: "pointer",
              borderRadius: "var(--radius)", fontFamily: "'Figtree', sans-serif",
              textAlign: "left", justifyContent: collapsed ? "center" : "flex-start",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--sidebar-primary)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
          >
            <span style={{
              width: 24, height: 24, flexShrink: 0, borderRadius: "var(--radius-tag)",
              backgroundColor: "rgba(0,0,0,0.08)", color: "var(--foreground)",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 700,
            }}>{initials(opIdentity.name)}</span>
            {!collapsed && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, color: "var(--foreground)", lineHeight: "21px",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{opIdentity.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", lineHeight: "18px",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{opIdentity.rank}</div>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <Suspense
          fallback={
            <div className="flex-1" style={{ backgroundColor: "var(--background)" }} />
          }
        >
          <Outlet />
        </Suspense>
      </main>

      {/* Drawer overlay */}
      <DrawerHost />

      {/* Command Palette */}
      <CommandPalette open={cmdPaletteOpen} onClose={() => setCmdPaletteOpen(false)} />

      {/* Keyboard Shortcuts */}
      <KeyboardShortcuts open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* Global alerts — persistent floating bell + slide-in panel on every screen. */}
      <GlobalAlertsHost />
    </div>
  );
}

/** Compact role label for the locked-item tooltip. */
function humanRoleShort(r: OperatorRole): string {
  switch (r) {
    case "PILOT_ADMIN":   return "Pilot Admin";
    case "SUPERVISOR":    return "Supervisor";
    case "DUTY_OPERATOR": return "Duty Operator";
    case "CUAS_OPERATOR": return "C-UAS Operator";
    case "COMMAND":       return "Command";
    default: return r;
  }
}