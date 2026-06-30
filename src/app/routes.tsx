import { createBrowserRouter } from "react-router";
import { AppLayout } from "./components/layout/AppLayout";

function NotFound() {
  return (
    <div className="flex items-center justify-center h-full" style={{ fontFamily: "'Figtree', sans-serif" }}>
      <div className="text-center" style={{ padding: "var(--space-8)" }}>
        <h2 style={{ color: "var(--foreground)", marginBottom: "var(--space-2)" }}>Page Not Found</h2>
        <p style={{ color: "var(--muted-foreground)", fontSize: "var(--text-sm)", fontFamily: "'Figtree', sans-serif" }}>The requested page does not exist.</p>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  // === Root + Suite launcher — standalone (no AppLayout chrome) ============
  {
    path: "/",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { LauncherPage } = await import("./components/pages/LauncherPage");
      return { Component: LauncherPage };
    },
  },
  {
    path: "/launch",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { LauncherPage } = await import("./components/pages/LauncherPage");
      return { Component: LauncherPage };
    },
  },
  // === Atmos Eye + Atmos Bridge — standalone products =====================
  {
    path: "/eye",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { EyePage } = await import("./components/pages/EyePage");
      return { Component: EyePage };
    },
  },
  {
    path: "/bridge",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { BridgePage } = await import("./components/pages/BridgePage");
      return { Component: BridgePage };
    },
  },
  {
    path: "/atmos-bridge",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { AtmosBridgePage } = await import("./components/pages/AtmosBridgePage");
      return { Component: AtmosBridgePage };
    },
  },
  {
    path: "/error-states",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { ErrorStatesPage } = await import("./components/pages/ErrorStatesPage");
      return { Component: ErrorStatesPage };
    },
  },
  {
    path: "/card-states",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { FloatingCardStatesPage } = await import("./components/pages/FloatingCardStatesPage");
      return { Component: FloatingCardStatesPage };
    },
  },
  {
    path: "/floating-cards",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { FloatingCardStatesPage } = await import("./components/pages/FloatingCardStatesPage");
      return { Component: FloatingCardStatesPage };
    },
  },
  {
    path: "/2dicons",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { IconCatalogPage } = await import("./components/pages/IconCatalogPage");
      return { Component: IconCatalogPage };
    },
  },
  {
    path: "/asset-hovers",
    HydrateFallback: () => <div />,
    lazy: async () => {
      const { AssetHoverStatesPage } = await import("./components/pages/AssetHoverStatesPage");
      return { Component: AssetHoverStatesPage };
    },
  },
  // === Atmos Web — pathless layout route, children supply absolute paths ===
  {
    Component: AppLayout,
    HydrateFallback: () => <div />,
    children: [
      {
        path: "dashboard",
        lazy: async () => {
          const { LockedPage } = await import("./components/shared/LockedPage");
          return {
            Component: () => (
              <LockedPage module="Dashboard" allowedRoles={[]}
                reason="The Dashboard is locked in this build. The live operational surface is Map (RASP)." />
            ),
          };
        },
      },
      {
        path: "map",
        lazy: async () => {
          const { MapViewPage } = await import("./components/pages/MapViewPage");
          return { Component: MapViewPage };
        },
      },
      {
        path: "map-unified",
        lazy: async () => {
          const { MapUnifiedPage } = await import("./components/pages/MapUnifiedPage");
          return { Component: MapUnifiedPage };
        },
      },
      {
        path: "after-action",
        lazy: async () => {
          const { PilotReportsPage } = await import("./components/pages/PilotReportsPage");
          return { Component: PilotReportsPage };
        },
      },
      {
        path: "comms",
        lazy: async () => {
          const { CommsPage } = await import("./components/pages/CommsPage");
          return { Component: CommsPage };
        },
      },
      {
        path: "directory",
        lazy: async () => {
          const { JurisdictionsPage } = await import("./components/pages/JurisdictionsPage");
          return { Component: JurisdictionsPage };
        },
      },
      {
        path: "missions",
        lazy: async () => {
          const { MissionsPage } = await import("./components/pages/MissionsPage");
          return { Component: MissionsPage };
        },
      },
{
        path: "missions/:missionId",
        lazy: async () => {
          const { MissionDetailPage } = await import("./components/pages/MissionDetailPage");
          return { Component: MissionDetailPage };
        },
      },
      {
        path: "missions/:missionId/report",
        lazy: async () => {
          const { MissionReportPage } = await import("./components/pages/MissionReportPage");
          return { Component: MissionReportPage };
        },
      },
      // Unified Catalog hub — landing page with Types + Inventory cards
      {
        path: "catalog",
        lazy: async () => {
          const { CatalogHubPage } = await import("./components/pages/CatalogHubPage");
          return { Component: CatalogHubPage };
        },
      },
      {
        path: "catalog/types",
        lazy: async () => {
          const { CombinedCataloguePage } = await import("./components/pages/CombinedCataloguePage");
          return { Component: CombinedCataloguePage };
        },
      },
      {
        path: "catalog/inventory",
        lazy: async () => {
          const { InventoryPage } = await import("./components/pages/InventoryPage");
          return { Component: InventoryPage };
        },
      },
      // Legacy /catalogue → redirect to /catalog/types
      {
        path: "catalogue",
        lazy: async () => {
          const { Navigate } = await import("react-router");
          return { Component: () => <Navigate to="/catalog/types" replace /> };
        },
      },
      {
        path: "uas-catalogue",
        lazy: async () => {
          const { UASCataloguePage } = await import("./components/pages/UASCataloguePage");
          return { Component: UASCataloguePage };
        },
      },
      {
        path: "cuas-catalogue",
        lazy: async () => {
          const { CUASCataloguePage } = await import("./components/pages/CUASCataloguePage");
          return { Component: CUASCataloguePage };
        },
      },
      {
        path: "sites-catalogue",
        lazy: async () => {
          const { SitesCataloguePage } = await import("./components/pages/SitesCataloguePage");
          return { Component: SitesCataloguePage };
        },
      },
      {
        path: "simulation",
        lazy: async () => {
          const { SimulationSandboxPage } = await import("./components/pages/SimulationSandboxPage");
          return { Component: SimulationSandboxPage };
        },
      },
      {
        path: "task-flight-planner",
        lazy: async () => {
          const { TaskFlightPlannerPage } = await import("./components/pages/TaskFlightPlannerPage");
          return { Component: TaskFlightPlannerPage };
        },
      },
      // Phase 1 — Atmos Web spec §9.1 modules (placeholders until real pages land)
      {
        path: "tasks",
        lazy: async () => {
          const { TasksPage } = await import("./components/pages/TasksPage");
          return { Component: TasksPage };
        },
      },
      // Legacy /inventory → redirect to /catalog/inventory
      {
        path: "inventory",
        lazy: async () => {
          const { Navigate } = await import("react-router");
          return { Component: () => <Navigate to="/catalog/inventory" replace /> };
        },
      },
      // Sensors folded into Catalog. Keep redirect for legacy bookmarks.
      {
        path: "sensors",
        lazy: async () => {
          const { Navigate } = await import("react-router");
          return { Component: () => <Navigate to="/catalog/inventory" replace /> };
        },
      },
      // Admin hub — Configurations + Integrations cards
      {
        path: "admin",
        lazy: async () => {
          const { LockedPage } = await import("./components/shared/LockedPage");
          return {
            Component: () => (
              <LockedPage module="Admin" allowedRoles={[]}
                reason="System configuration and integrations are locked in this build." />
            ),
          };
        },
      },
      {
        path: "admin/integrations",
        lazy: async () => {
          const { IntegrationsPage } = await import("./components/pages/IntegrationsPage");
          return { Component: IntegrationsPage };
        },
      },
      // Legacy /integrations → redirect to /admin/integrations
      {
        path: "integrations",
        lazy: async () => {
          const { Navigate } = await import("react-router");
          return { Component: () => <Navigate to="/admin/integrations" replace /> };
        },
      },
      // Planning — Phase 2 placeholder (sidebar entry shows a lock badge)
      {
        path: "planning",
        lazy: async () => {
          const { PlanningLockedPage } = await import("./components/pages/PlanningLockedPage");
          return { Component: PlanningLockedPage };
        },
      },
      // Sensor health moved inline into the Inventory > Sensors side panel
      // — no separate page needed.
      // /bridge and /eye are now top-level routes (no AppLayout chrome)
      // and reached via the LauncherPage at /launch.
      {
        path: "atmos-ai",
        lazy: async () => {
          const { AtmosAIPage } = await import("./components/pages/AtmosAIPage");
          return { Component: AtmosAIPage };
        },
      },
      {
        path: "reports",
        lazy: async () => {
          const { PilotReportsPage } = await import("./components/pages/PilotReportsPage");
          return { Component: PilotReportsPage };
        },
      },
      {
        path: "reports/:reportId",
        lazy: async () => {
          const { ReportDetailPage } = await import("./components/pages/ReportDetailPage");
          return { Component: ReportDetailPage };
        },
      },
      {
        path: "notifications",
        lazy: async () => {
          const { NotificationsPage } = await import("./components/pages/NotificationsPage");
          return { Component: NotificationsPage };
        },
      },
      {
        path: "settings",
        lazy: async () => {
          const { LockedPage } = await import("./components/shared/LockedPage");
          return {
            Component: () => (
              <LockedPage module="Settings" allowedRoles={[]}
                reason="System configuration (catalogue policies, integrations, AI agents, retention) is locked in this build." />
            ),
          };
        },
      },
      {
        path: "support",
        lazy: async () => {
          const { LockedPage } = await import("./components/shared/LockedPage");
          return {
            Component: () => (
              <LockedPage module="Support" allowedRoles={[]}
                reason="In-app support (docs, ticketing, contact) is coming in a later build." />
            ),
          };
        },
      },
      {
        path: "audit",
        lazy: async () => {
          const { AuditLogPage } = await import("./components/pages/AuditLogPage");
          const { RoleLock } = await import("./components/shared/LockedPage");
          return {
            Component: () => (
              <RoleLock allowedRoles={["PILOT_ADMIN", "SUPERVISOR"]}
                module="Audit log"
                reason="The cross-product audit log is reserved for oversight roles. Operators see their own action history attached to the records they touch (Tasks, AAR, Reports).">
                <AuditLogPage />
              </RoleLock>
            ),
          };
        },
      },
      {
        path: "decision-cards",
        lazy: async () => {
          const { DecisionCardShowcasePage } = await import("./components/pages/DecisionCardShowcasePage");
          return { Component: DecisionCardShowcasePage };
        },
      },
      {
        path: "timeline",
        lazy: async () => {
          const { TimelineOptionsPage } = await import("./components/pages/TimelineOptionsPage");
          return { Component: TimelineOptionsPage };
        },
      },
      { path: "*", Component: NotFound },
    ],
  },
]);
