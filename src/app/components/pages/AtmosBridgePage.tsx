/**
 * AtmosBridgePage — Edge bridge for fielded sensors.
 *
 * Self-contained app (no AppLayout) with a slim left sidebar that lists
 * two surfaces:
 *   • Server   — the upstream link this bridge is forwarding into
 *   • Sensors  — local sensors wired into this bridge
 *
 * Sensors view follows the operations brief: one row per sensor with
 * Name · ID · Type · Data Received From Sensor? · Data Sending To
 * Server? · View Details, clicking a row opens a 360 px DetailDrawer
 * with General / Health / Data / Troubleshoot tabs.
 */

import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Server, Radar, ArrowLeft,
  Plus, Check, X as XIcon, ChevronDown, Search,
  CheckCircle2, XCircle, Loader, Upload, KeyRound, Link2,
  SlidersHorizontal,
} from "lucide-react";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV,
  DetailFooter, ghostFooterBtn, ViewDetailsRow,
} from "../shared/DetailDrawer";
import { UsageHistoryChart, usageHours } from "../inventory/UsageHistoryChart";
import { DEFAULT_BRIDGE_ID, bridgeById } from "../../data/sensor-bridge";
import {
  FormCard, FormField,
  formInputSty, formTextareaSty,
  formPrimaryBtn, formGhostBtn, formGhostRowBtn,
  WizardDrawer, type WizardStep,
} from "../shared/FormPrimitives";
import {
  EdgeTable, type EdgeColumn,
  TextCell, BadgeListCell,
} from "../shared/EdgeTable";
import { EdgeSelect } from "../shared/EdgeSelect";
import { SearchSelect } from "../shared/SearchSelect";
import { StatusBadge, type BadgeColorFamily } from "../shared/StatusBadge";
import { CreatedDialog } from "../shared/CreatedDialog";

const FG = "'Figtree', sans-serif";

/* IDs / codes / fingerprints render in Figtree (NOT mono) — tabular figures
   + a touch of letter-spacing keep them legible as codes. */
const codeStyle: React.CSSProperties = {
  fontFamily: FG,
  fontVariantNumeric: "tabular-nums",
  letterSpacing: 0.2,
};
/** Inline Figtree code span for an id/fingerprint. */
function Code({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span style={{
      ...codeStyle,
      color: muted ? "var(--muted-foreground)" : "inherit",
    }}>{children}</span>
  );
}

/* =====================================================================
   Demo data — sensors wired into this bridge
   ===================================================================== */
type SensorKind = "RADAR" | "EO/IR" | "RF" | "EYEREC";

/** Human label for a sensor kind. Atmos Eye (the EyeRec optical sensor) is a
 *  first-class sensor feeding the bridge, so it reads as "Atmos Eye". */
function kindLabel(kind: SensorKind): string {
  return kind === "EYEREC" ? "Atmos Eye" : kind;
}

interface LocalSensor {
  id: string;
  name: string;
  kind: SensorKind;
  model: string;
  location: string;
  lat: number;
  lng: number;
  unit?: string;
  operator: string;
  // Connection — set during the add-new-sensor flow. Standard sensors use
  // port + protocol; Atmos Eye receivers use a gateway path + upstream RTSP URL.
  port: string;
  protocol: string;
  gatewayPath?: string;
  rtspUrl?: string;
  // Lifecycle
  registeredAtMs: number;
  firmware: string;
  // Health
  receivingFromSensor: boolean;
  // Routing — upstream server ids this sensor fans out to (0..N).
  forwardsTo: string[];
}

// Demo data — uses fixed timestamps so the registered dates stay stable
// across reloads and don't break the AtmosBridge "no Date.now" rule.
const T0 = 1_730_000_000_000; // baseline
const LOCAL_SENSORS: LocalSensor[] = [
  { id: "RDR-123",  name: "RADAR 123",   kind: "RADAR",  model: "BEL Pirada-Mk2", location: "Pathankot · Sector 4",  lat: 32.225, lng: 75.65, operator: "Pilot Ops",       port: "eth0",    protocol: "Asterix CAT-48", registeredAtMs: T0 -  3 * 86_400_000, firmware: "v3.4.2", receivingFromSensor: true,  forwardsTo: ["SRV-1", "SRV-2"] },
  { id: "RDR-344",  name: "RADAR 344",   kind: "RADAR",  model: "BEL Aslesha",    location: "Adampur · Sector 7",    lat: 31.43,  lng: 75.76, operator: "Pilot Ops",       port: "eth1",    protocol: "Asterix CAT-48", registeredAtMs: T0 -  8 * 86_400_000, firmware: "v3.4.1", receivingFromSensor: true,  forwardsTo: ["SRV-1"] },
  { id: "EO-23",    name: "EO 23",       kind: "EO/IR",     model: "DRDO Drishti",   location: "Mukerian · Sector 9",   lat: 31.95,  lng: 75.62, operator: "Pilot Ops",       port: "USB-1",   protocol: "RTSP",           registeredAtMs: T0 - 12 * 86_400_000, firmware: "v2.9.0", receivingFromSensor: true,  forwardsTo: ["SRV-2"] },
  { id: "EO-645",   name: "EO 645",      kind: "EO/IR",     model: "DRDO Drishti",   location: "Jalandhar · Sector 7",  lat: 31.33,  lng: 75.58, operator: "Pilot Ops",       port: "USB-2",   protocol: "RTSP",           registeredAtMs: T0 - 18 * 86_400_000, firmware: "v2.9.0", receivingFromSensor: false, forwardsTo: ["SRV-1"] },
  { id: "RF-23",    name: "RF 23",       kind: "RF",     model: "Samyukta-X",     location: "Pathankot · Sector 4",  lat: 32.21,  lng: 75.66, operator: "Pilot Ops",       port: "ttyS0",   protocol: "AMQP",           registeredAtMs: T0 - 21 * 86_400_000, firmware: "v1.8.5", receivingFromSensor: true,  forwardsTo: [] },
  { id: "RF-56",    name: "RF 56",       kind: "RF",     model: "Samyukta-X",     location: "Adampur · Sector 7",    lat: 31.42,  lng: 75.74, operator: "Pilot Ops",       port: "ttyUSB0", protocol: "AMQP",           registeredAtMs: T0 - 25 * 86_400_000, firmware: "v1.8.5", receivingFromSensor: true,  forwardsTo: ["SRV-1", "SRV-2", "SRV-3"] },
  { id: "EYE-223A", name: "Atmos Eye 223", kind: "EYEREC", model: "Atmos Eye Mk-1", location: "Forward post A",        lat: 32.12,  lng: 75.40, operator: "Field unit 12",   port: "USB-1",   protocol: "Custom JSON",    registeredAtMs: T0 -  2 * 86_400_000, firmware: "v0.9.4", receivingFromSensor: false, forwardsTo: ["SRV-3"] },
  { id: "EYE-223B", name: "Atmos Eye 223", kind: "EYEREC", model: "Atmos Eye Mk-1", location: "Forward post B",        lat: 32.14,  lng: 75.42, operator: "Field unit 13",   port: "USB-2",   protocol: "Custom JSON",    registeredAtMs: T0 -  1 * 86_400_000, firmware: "v0.9.4", receivingFromSensor: true,  forwardsTo: ["SRV-1"] },
];

function fmtDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-GB",
    { day: "numeric", month: "long", year: "numeric" });
}

/* Deterministic 32-bit hash of a string — same technique UptimeSpark uses.
   Lets us derive stable demo metrics from a sensor without Date.now /
   Math.random (both forbidden in this file). */
function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/* Pick a value from a 0..1 fraction, deterministically. */
function pick<T>(frac: number, arr: T[]): T {
  return arr[Math.min(arr.length - 1, Math.floor(frac * arr.length))];
}

type LinkState = "live" | "local" | "degraded" | "down";

/** A sensor's per-link state to ONE server (null = not routed to it).
 *   not receiving -> down; otherwise the server's own status carries through. */
function linkStateFor(sensor: LocalSensor, server: BridgeServer): LinkState | null {
  if (!sensor.forwardsTo.includes(server.id)) return null;
  if (!sensor.receivingFromSensor) return "down";
  return server.status;
}

/** Overall sensor state. A sensor can run perfectly well WITHOUT a server —
 *  receiving frames but forwarding to none is a healthy "Local" state, not a
 *  fault. "Degraded" is reserved for sensors that DO target servers but have
 *  no live one to reach.
 *   not receiving              -> down     (red — no frames at all)
 *   receiving, no targets       -> local    (cyan — standalone, not forwarding)
 *   receiving, ≥1 live target    -> live     (green — forwarding upstream)
 *   receiving, targets all dead  -> degraded (amber — wants to forward, can't) */
function linkState(s: LocalSensor, servers: BridgeServer[] = SEED_SERVERS): LinkState {
  if (!s.receivingFromSensor) return "down";
  if (s.forwardsTo.length === 0) return "local";
  const anyLive = s.forwardsTo.some((id) => servers.some((sv) => sv.id === id && sv.status === "live"));
  return anyLive ? "live" : "degraded";
}

const STATE_THEME: Record<LinkState, {
  dot: string; label: string; tint: string;
}> = {
  live:     { dot: "#10b981", label: "Connected",    tint: "#10b981" },
  local:    { dot: "#06b6d4", label: "Local",        tint: "#06b6d4" },
  degraded: { dot: "#f59e0b", label: "Degraded",     tint: "#f59e0b" },
  down:     { dot: "#dc2626", label: "Disconnected", tint: "#dc2626" },
};

interface SensorMetrics {
  state: LinkState;
  rxRate: string;   // receiving rate
  txRate: string;   // sending rate
  uptime: string;
  lastSeen: string;
  packets: string;
  link: string;     // link quality label
  linkColor: string;
  frameHz: number;  // frames/sec, drives the live strip cadence
}

/** Stable, demo-only telemetry derived deterministically from the sensor.
   Live sensors get healthy numbers; degraded/down sensors get the
   "no data" treatment. */
function deriveMetrics(s: LocalSensor, servers: BridgeServer[] = SEED_SERVERS): SensorMetrics {
  const state = linkState(s, servers);
  const h = hashStr(s.id);
  const f1 = (h % 1000) / 1000;            // 0..1
  const f2 = ((h >> 7) % 1000) / 1000;
  const f3 = ((h >> 13) % 1000) / 1000;

  if (state === "down") {
    return {
      state,
      rxRate: "No data", txRate: "No data",
      uptime: "—", lastSeen: "12s ago",
      packets: "0", link: "Down", linkColor: STATE_THEME.down.tint,
      frameHz: 0,
    };
  }

  const rx = (3.4 + f1 * 1.6);             // 3.4 – 5.0 Mb/s
  const tx = (state === "degraded" || state === "local") ? 0 : rx - 0.05 - f2 * 0.25;
  const days = 1 + Math.floor(f1 * 6);     // 1 – 6 d
  const hours = Math.floor(f2 * 24);       // 0 – 23 h
  const packetsM = (0.6 + f3 * 1.8);       // 0.6 – 2.4 M
  const link = state === "degraded" ? "Fair"
    : state === "local" ? "Local"
    : pick(f3, ["Good", "Good", "Strong", "Good"]);
  // Local = receiving fine, just not forwarding upstream (by design).
  const txRate = state === "local" ? "Local only"
    : state === "degraded" ? "Paused"
    : `${tx.toFixed(1)} Mb/s`;

  return {
    state,
    rxRate: `${rx.toFixed(1)} Mb/s`,
    txRate,
    uptime: `${days}d ${hours}h`,
    lastSeen: "2s ago",
    packets: `${packetsM.toFixed(1)}M`,
    link,
    linkColor: STATE_THEME[state].tint,
    frameHz: 3 + Math.floor(f2 * 4),       // 3 – 6, drives strip animation
  };
}

/* =====================================================================
   PAGE
   ===================================================================== */
type Surface = "sensors" | "servers" | "config";

export function AtmosBridgePage() {
  const [surface, setSurface] = useState<Surface>("sensors");
  // Servers + sensors both live at the page level so the Overview routing
  // matrix, the per-server / per-sensor detail panels, and routing edits all
  // share one source of truth.
  const [servers, setServers] = useState<BridgeServer[]>(SEED_SERVERS);
  const [sensors, setSensors] = useState<LocalSensor[]>(LOCAL_SENSORS);
  // Detail panels are page-level so any surface (Overview matrix included) can
  // open them.
  const [viewServerId, setViewServerId] = useState<string | null>(null);
  const [viewSensorId, setViewSensorId] = useState<string | null>(null);
  const viewServer = servers.find((s) => s.id === viewServerId) ?? null;
  const viewSensor = sensors.find((s) => s.id === viewSensorId) ?? null;

  const addServer = (name: string, endpoint: string) => {
    const label = name.trim() || endpoint.replace(/^\w+:\/\//, "").split(":")[0] || "new-server.atmos.local";
    setServers((cur) => [
      {
        id: `SRV-${hashStr(endpoint)}`, name: label, endpoint,
        status: "live", protocol: "Apache Kafka 3.6",
        pairedAtMs: T0, roundTripMs: 40, authFp: "sha256:new…key",
      },
      // Only one server is connected at a time — demote all others to disconnected.
      ...cur.map((s) => ({ ...s, status: "down" as LinkState })),
    ]);
  };
  // Removing a server also unroutes every sensor that forwarded to it.
  const removeServer = (id: string) => {
    setServers((cur) => cur.filter((s) => s.id !== id));
    setSensors((cur) => cur.map((s) => ({ ...s, forwardsTo: s.forwardsTo.filter((sid) => sid !== id) })));
    setViewServerId(null);
  };
  const addSensor = (s: LocalSensor) => setSensors((cur) => [s, ...cur]);
  // Toggle whether a sensor forwards to a given server.
  const toggleRouting = (sensorId: string, serverId: string) =>
    setSensors((cur) => cur.map((s) => s.id !== sensorId ? s : {
      ...s,
      forwardsTo: s.forwardsTo.includes(serverId)
        ? s.forwardsTo.filter((id) => id !== serverId)
        : [...s.forwardsTo, serverId],
    }));

  return (
    <div style={{
      display: "flex", height: "100vh", minHeight: "100vh",
      backgroundColor: "var(--secondary)",
      fontFamily: FG, color: "var(--foreground)",
    }}>
      <BridgeSidebar surface={surface} onSelect={setSurface} />
      <main style={{ flex: 1, overflow: "auto", backgroundColor: "var(--secondary)" }}>
        {surface === "sensors" && (
          <SensorsView servers={servers} sensors={sensors}
            onAddSensor={addSensor} onOpenSensor={setViewSensorId}
            onAddServer={addServer}
            onToggleRouting={toggleRouting} onOpenServer={setViewServerId} />
        )}
        {surface === "servers" && (
          <ServersView servers={servers} sensors={sensors}
            onAdd={addServer} onOpenServer={setViewServerId} />
        )}
        {surface === "config" && (
          <ConfigurationView servers={servers} sensors={sensors} />
        )}
      </main>

      {viewServer && (
        <ServerDetailDrawer
          server={viewServer} servers={servers} sensors={sensors}
          onClose={() => setViewServerId(null)}
          onDisconnect={() => removeServer(viewServer.id)}
          onOpenSensor={(id) => { setViewServerId(null); setViewSensorId(id); }}
        />
      )}
      {viewSensor && (
        <SensorDetailDrawer
          sensor={viewSensor} servers={servers}
          onClose={() => setViewSensorId(null)}
          onToggleRouting={toggleRouting}
        />
      )}
    </div>
  );
}

/* =====================================================================
   BRIDGE HEADER — local header that mirrors the shared PageHeader look
   (title 20/600, subtitle 14 muted, optional count pill, rightActions).
   Used in place of PageHeader because PageHeader's Home breadcrumb
   navigates out of this self-contained app.
   ===================================================================== */
function BridgeHeader({ title, subtitle, count, rightActions }: {
  title: string; subtitle: string; count?: number;
  rightActions?: React.ReactNode;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      flexWrap: "wrap", gap: 12, marginBottom: 16,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{
            fontSize: 20, fontWeight: 600, lineHeight: "32px",
            color: "var(--foreground)", letterSpacing: "-0.02em",
          }}>{title}</span>
          {count != null && (
            <span style={{
              padding: "4px 12px", borderRadius: "var(--radius-tag)",
              backgroundColor: "var(--badge-success-bg)",
              border: "1px solid var(--badge-success-border)",
              color: "var(--badge-success-text)",
              fontSize: 12, fontWeight: 500, lineHeight: "18px", whiteSpace: "nowrap",
            }}>{`Entries ${count}`}</span>
          )}
        </div>
        <div style={{ fontSize: 14, color: "var(--muted-foreground)", lineHeight: "20px", marginTop: 4 }}>
          {subtitle}
        </div>
      </div>
      {rightActions && (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          {rightActions}
        </div>
      )}
    </div>
  );
}

/* Content wrapper matching the old Page shell padding / max width. */
function BridgeBody({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ padding: "24px 28px 36px", maxWidth: 1280, margin: "0 auto" }}>
      {children}
    </div>
  );
}

/* =====================================================================
   BRIDGE HEALTH STRIP — one-line, scannable bar shown atop both tabs.
   ===================================================================== */
function BridgeHealthStrip({ servers, sensors }: {
  servers: BridgeServer[]; sensors: LocalSensor[];
}) {
  const states = sensors.map((s) => linkState(s, servers));
  const down = states.filter((s) => s === "down").length;
  const degraded = states.filter((s) => s === "degraded").length;
  let ingest = 0;
  sensors.forEach((s) => {
    if (linkState(s, servers) === "live") ingest += parseFloat(deriveMetrics(s, servers).rxRate) || 0;
  });

  let dotColor: string;
  let phrase: React.ReactNode;
  if (down > 0) {
    dotColor = STATE_THEME.down.tint;
    phrase = <span style={{ color: STATE_THEME.down.tint, fontWeight: 600 }}>· {down} down</span>;
  } else if (degraded > 0) {
    dotColor = STATE_THEME.degraded.tint;
    phrase = <span style={{ color: STATE_THEME.degraded.tint, fontWeight: 600 }}>· {degraded} degraded</span>;
  } else {
    dotColor = STATE_THEME.live.tint;
    phrase = <span style={{ color: STATE_THEME.live.tint, fontWeight: 600 }}>Healthy</span>;
  }

  return (
    <div style={{
      backgroundColor: "var(--card)", border: "1px solid var(--border)",
      borderRadius: "var(--radius-card)", boxShadow: "var(--elevation-card)",
      padding: "10px 16px", marginBottom: 16,
      display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8,
      fontFamily: FG, fontSize: 13, color: "var(--muted-foreground)",
    }}>
      <Dot color={dotColor} />
      {phrase}
      <span>· <Code>{BRIDGE_ID}</Code> · {BRIDGE_AOR}</span>
      <span>· {sensors.length} sensors</span>
      <span>· {servers.length} servers</span>
      <span>· {ingest.toFixed(1)} Mb/s ingest</span>
    </div>
  );
}

const matrixCorner: React.CSSProperties = {
  textAlign: "left", padding: "10px 12px", fontSize: 12, fontWeight: 600,
  color: "var(--muted-foreground)", borderBottom: "1px solid var(--border)", whiteSpace: "nowrap",
};
const matrixColHead: React.CSSProperties = {
  ...matrixCorner, cursor: "pointer", textAlign: "center", width: 132,
};
const matrixRowHead: React.CSSProperties = {
  padding: "10px 12px", borderBottom: "1px solid var(--border)", cursor: "pointer", whiteSpace: "nowrap",
};
const matrixCell: React.CSSProperties = {
  padding: "10px 12px", borderBottom: "1px solid var(--border)", textAlign: "center",
  cursor: "pointer", verticalAlign: "middle", width: 132,
};

/* =====================================================================
   SIDEBAR — slim left rail with Overview / Server / Sensors entries
   ===================================================================== */
function BridgeSidebar({ surface, onSelect }: {
  surface: Surface; onSelect: (s: Surface) => void;
}) {
  return (
    <aside style={{
      width: 224,
      flexShrink: 0,
      borderRight: "1px solid var(--border)",
      backgroundColor: "var(--card)",
      display: "flex", flexDirection: "column",
    }}>
      {/* Brand header */}
      <div style={{
        padding: "16px 20px",
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: "var(--radius-tag)",
          backgroundColor: "var(--primary)", flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width={18} height={18} viewBox="0 0 25.2427 25.2427" fill="none" preserveAspectRatio="xMidYMid meet">
            <path d="M6.31055 6.31055L0 6.31055L6.31055 0L12.6211 0L12.6211 6.31055L6.31055 12.6211L6.31055 6.31055Z" fill="var(--background)" />
            <path d="M6.31055 18.9319L0 18.9319L6.31055 12.6214L12.6211 12.6214L12.6211 18.9319L6.31055 25.2425L6.31055 18.9319Z" fill="var(--background)" />
            <path d="M18.9319 6.31055L12.6214 6.31055L18.9319 0L25.2425 0L25.2425 6.31055L18.9319 12.6211L18.9319 6.31055Z" fill="var(--background)" />
            <path d="M18.9319 18.9319L12.6214 18.9319L18.9319 12.6214L25.2425 12.6214L25.2425 18.9319L18.9319 25.2425L18.9319 18.9319Z" fill="var(--background)" />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: -0.1, color: "var(--foreground)" }}>Atmos Bridge</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", letterSpacing: 0.4, textTransform: "uppercase" }}>
            Edge · Sensor bridge
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: "12px 12px" }}>
        <SidebarItem label="Sensors" Icon={Radar}  active={surface === "sensors"} onClick={() => onSelect("sensors")} />
        <SidebarItem label="Servers" Icon={Server} active={surface === "servers"} onClick={() => onSelect("servers")} />
        <SidebarItem label="Configuration" Icon={SlidersHorizontal} active={surface === "config"} onClick={() => onSelect("config")} />
      </nav>

      {/* Back to launcher */}
      <div style={{ padding: "12px 12px", borderTop: "1px solid var(--border)" }}>
        <Link to="/launch" style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "8px 12px", borderRadius: "var(--radius-button)",
          fontFamily: FG, fontSize: 12, fontWeight: 500,
          color: "var(--muted-foreground)", textDecoration: "none",
        }}>
          <ArrowLeft size={13} /> Launcher
        </Link>
      </div>
    </aside>
  );
}

function SidebarItem({ label, Icon, active, onClick }: {
  label: string; Icon: React.ComponentType<{ size?: number }>;
  active: boolean; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      style={{
        width: "100%",
        display: "flex", alignItems: "center", gap: 12,
        padding: "8px 12px", borderRadius: "var(--radius-button)", marginBottom: 4,
        border: "none",
        backgroundColor: active ? "var(--edge-indigo-100)" : "transparent",
        color: active ? "var(--foreground)" : "var(--muted-foreground)",
        cursor: "pointer",
        fontFamily: FG, fontSize: 14,
        fontWeight: active ? 600 : 500,
        textAlign: "left",
      }}>
      <Icon size={14} />
      {label}
    </button>
  );
}

/* =====================================================================
   SERVER VIEW — upstream pairing + link metrics
   ===================================================================== */
// Re-export the canonical bridge id from the shared mapping module so
// the edge view, Web inventory, and Server tab all read the same value.
const BRIDGE_ID         = DEFAULT_BRIDGE_ID;
const BRIDGE_AOR        = bridgeById(BRIDGE_ID)?.aor ?? "Adampur AOR";
const SERVER_ENDPOINT   = "kafka://ops-aor1.atmos.local:9093";
const SERVER_NAME       = "ops-aor1.atmos.local";
const PAIRED_AT_MS      = T0 - 27 * 86_400_000;
const AUTH_KEY_FP       = "sha256:8f3a…91e2";
/** Sensors currently routed to a given server. */
function sensorsForServer(sensors: LocalSensor[], serverId: string): LocalSensor[] {
  return sensors.filter((s) => s.forwardsTo.includes(serverId));
}

/* ─── Upstream servers this bridge can forward into ─── */
interface BridgeServer {
  id: string;
  name: string;
  endpoint: string;
  status: LinkState;          // live = Connected, degraded, down = Disconnected
  protocol: string;
  pairedAtMs: number;
  roundTripMs: number;
  authFp: string;
}
const SERVER_STATUS_LABEL: Record<LinkState, string> = {
  live: "Connected", local: "Local", degraded: "Degraded", down: "Disconnected",
};
const SERVER_STATUS_FAMILY: Record<LinkState, BadgeColorFamily> = {
  live: "success", local: "cyan", degraded: "warning", down: "error",
};
const SEED_SERVERS: BridgeServer[] = [
  { id: "SRV-1", name: SERVER_NAME,             endpoint: SERVER_ENDPOINT,                          status: "live",     protocol: "Apache Kafka 3.6", pairedAtMs: PAIRED_AT_MS,         roundTripMs: 38,  authFp: AUTH_KEY_FP },
  { id: "SRV-2", name: "ops-aor2.atmos.local",  endpoint: "kafka://ops-aor2.atmos.local:9093",      status: "degraded", protocol: "Apache Kafka 3.6", pairedAtMs: T0 - 12 * 86_400_000, roundTripMs: 121, authFp: "sha256:4b1c…77da" },
  { id: "SRV-3", name: "drdo-relay.af.local",   endpoint: "kafka://drdo-relay.af.local:9093",       status: "down",     protocol: "Apache Kafka 3.6", pairedAtMs: T0 - 40 * 86_400_000, roundTripMs: 0,   authFp: "sha256:90ef…1a22" },
];

/* Small button styles reused by the server surface. */
const serverPrimaryBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  padding: "8px 16px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--primary)",
  backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
  cursor: "pointer", fontFamily: FG, fontSize: 14, fontWeight: 600, letterSpacing: -0.1, flexShrink: 0,
};
const serverGhostBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  padding: "8px 16px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--card)", color: "var(--muted-foreground)",
  cursor: "pointer", fontFamily: FG, fontSize: 14, fontWeight: 600, letterSpacing: -0.1, flexShrink: 0,
};

/* Server list — one row per upstream server, click to open its dashboard. */
/* =====================================================================
   SERVER DASHBOARD — connected-state health view. Leads with a live
   status hero, a KPI grid of upstream link metrics, then a two-column
   row: aggregate sensor-forwarding health (the frames flowing through
   this bridge) + an upstream throughput sparkline and link/auth detail.
   All values are deterministic.
   ===================================================================== */
function ServerDetailDrawer({ server, servers, sensors, onClose, onDisconnect, onOpenSensor }: {
  server: BridgeServer;
  servers: BridgeServer[];
  sensors: LocalSensor[];
  onClose: () => void;
  onDisconnect: () => void;
  onOpenSensor: (id: string) => void;
}) {
  const theme = STATE_THEME[server.status];
  const isDown = server.status === "down";
  // Only the sensors routed to THIS server, with their per-link state.
  const routed = sensorsForServer(sensors, server.id)
    .map((s) => ({ s, state: linkStateFor(s, server) ?? "down" as LinkState, m: deriveMetrics(s, servers) }));
  const live     = routed.filter((r) => r.state === "live").length;
  const degraded = routed.filter((r) => r.state === "degraded").length;
  const down     = routed.filter((r) => r.state === "down").length;
  // Aggregate ingest throughput — sum of receiving rates across live links.
  let rxSum = 0;
  routed.forEach((r) => { if (r.state === "live") rxSum += parseFloat(r.m.rxRate) || 0; });
  const throughput = isDown ? "—" : `${rxSum.toFixed(1)} Mb/s`;
  const rtt = isDown ? "—" : `${server.roundTripMs} ms`;

  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={server.name}
        subtitle={`Server · ${theme.label} · ${server.protocol}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"              v={<Code>{server.id}</Code>} />
          <KV k="Name"            v={server.name} />
          <KV k="Server Endpoint" v={<Code>{server.endpoint}</Code>} />
        </DetailSection>

        <DetailSection title="Health">
          <KV k="Status"          v={theme.label} />
          <KV k="Last Inspection" v={fmtDate(server.pairedAtMs)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <UsageHistoryChart data={usageHours(server.id)} />
          </div>
        </DetailSection>

        <DetailSection title="Data">
          <KV k="Data Protocol" v={server.protocol} />
          {/* Sensors forwarding to this server — green / yellow / red status dots. */}
          <div style={{ gridColumn: "1 / -1" }}>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>Sensors</div>
            {routed.length === 0 ? (
              <div style={{ fontSize: 13, color: "var(--muted-foreground)", padding: "4px 0" }}>
                No sensors are forwarding to this server.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {routed.map(({ s, state, m }) => (
                  <button key={s.id} onClick={() => onOpenSensor(s.id)} style={sensorRowBtn}>
                    <Dot color={STATE_THEME[state].dot} />
                    <div style={{ minWidth: 0, flex: 1, textAlign: "left" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)",
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}><Code>{s.id}</Code> · {kindLabel(s.kind)}</div>
                    </div>
                    <span style={{ fontSize: 12, color: "var(--muted-foreground)",
                      fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
                      {state === "down" ? "No data" : m.rxRate}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DetailSection>
      </DetailBody>
      <DetailFooter>
        <button onClick={onDisconnect} style={ghostFooterBtn}>Disconnect</button>
      </DetailFooter>
    </DetailDrawer>
  );
}

/* Clickable sensor row used in the server panel + matrix legends. */
const sensorRowBtn: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 10,
  padding: "10px 0", borderBottom: "1px solid var(--border)",
  background: "none", border: "none", borderBottomStyle: "solid",
  borderBottomWidth: 1, borderBottomColor: "var(--border)",
  width: "100%", cursor: "pointer", fontFamily: FG,
};

const dashCard: React.CSSProperties = {
  backgroundColor: "var(--card)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-card)", padding: 16,
  boxShadow: "var(--elevation-card)",
  display: "flex", flexDirection: "column", gap: 12,
};
const dashCardTitle: React.CSSProperties = {
  fontSize: 14, fontWeight: 600, color: "var(--foreground)", letterSpacing: -0.1,
};

function HealthLegend({ color, label, n }: { color: string; label: string; n: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--muted-foreground)" }}>
      <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: color }} />
      {label} <strong style={{ color: "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>{n}</strong>
    </span>
  );
}

/** Empty-state shown on the Server tab when the bridge isn't paired
 *  yet. One CTA opens the existing SensorConnectionDrawer; the steps
 *  inside (endpoint → auth key → test) stay identical. */
function SetupPanel({ onStart }: { onStart: () => void }) {
  return (
    <div style={{
      border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
      backgroundColor: "var(--card)",
      boxShadow: "var(--elevation-card)",
      padding: "36px 28px",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
      textAlign: "center",
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 999,
        backgroundColor: "#a855f714",
        border: "1px solid #a855f740",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        color: "#a855f7",
      }}>
        <Link2 size={22} />
      </div>
      <div style={{
        fontSize: 16, fontWeight: 700, color: "var(--foreground)",
        letterSpacing: -0.1,
      }}>This bridge isn't connected yet</div>
      <div style={{
        fontSize: 14, color: "var(--muted-foreground)", lineHeight: 1.5, maxWidth: 380,
      }}>
        Generate an authentication key in the Atmos Web inventory
        (<strong>Sensors → Add new sensor</strong>), then paste it here to
        pair the bridge and start forwarding sensor data upstream.
      </div>
      <button onClick={onStart} style={{ ...serverPrimaryBtn, marginTop: 8, padding: "12px 16px" }}>
        <Link2 size={14} /> Set Up Connection
      </button>
    </div>
  );
}

/* =====================================================================
   SENSORS VIEW — table of local sensors + detail drawer
   ===================================================================== */
function SensorsView({ servers, sensors, onAddSensor, onOpenSensor, onAddServer, onToggleRouting, onOpenServer }: {
  servers: BridgeServer[];
  sensors: LocalSensor[];
  onAddSensor: (s: LocalSensor) => void;
  onOpenSensor: (id: string) => void;
  onAddServer: (name: string, endpoint: string) => void;
  onToggleRouting: (sensorId: string, serverId: string) => void;
  onOpenServer: (id: string) => void;
}) {
  const [adding,      setAdding]      = useState(false);
  const [connecting,  setConnecting]  = useState(false);
  const [created,     setCreated]     = useState<LocalSensor | null>(null);
  const [query,       setQuery]       = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sensors;
    return sensors.filter((r) =>
      r.name.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      r.kind.toLowerCase().includes(q) ||
      kindLabel(r.kind).toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q)
    );
  }, [sensors, query]);

  return (
    <BridgeBody>
      <BridgeHeader
        title="Sensors"
        subtitle="Local sensors wired into this bridge"
        rightActions={
          <button onClick={() => setAdding(true)} style={serverPrimaryBtn}>
            <Plus size={14} /> Add Sensor
          </button>
        }
      />

      {/* Search — full-width, matches the Atmos Web pattern. */}
      <div style={{ position: "relative", marginBottom: 16 }}>
        <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)", pointerEvents: "none" }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sensors by name, id, type…"
          style={{
            width: "100%", height: 44, boxSizing: "border-box",
            padding: "0 14px 0 40px", borderRadius: "var(--radius-button)",
            border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--card)",
            color: "var(--foreground)", fontFamily: FG, fontSize: 14, outline: "none",
            boxShadow: "var(--edge-shadow-hairline)",
          }} />
      </div>

      <SensorTable
        rows={filtered}
        total={sensors.length}
        servers={servers}
        query={query}
        onQuery={setQuery}
        onPick={(s) => onOpenSensor(s.id)}
      />
      {adding && (
        <AddSensorWizard
          servers={servers}
          onClose={() => setAdding(false)}
          onComplete={(s) => { onAddSensor(s); setAdding(false); setCreated(s); }}
        />
      )}
      {created && (
        <CreatedDialog
          title="New Sensor Added"
          body="The sensor is now wired into this bridge."
          onClose={() => setCreated(null)}
          onViewDetails={() => { const id = created.id; setCreated(null); onOpenSensor(id); }}
        />
      )}
      {connecting && (
        <SensorConnectionDrawer
          onClose={() => setConnecting(false)}
          onPaired={(name, endpoint) => { setConnecting(false); onAddServer(name, endpoint); }}
        />
      )}
    </BridgeBody>
  );
}

/* =====================================================================
   SERVERS VIEW — upstream servers this bridge forwards into
   ===================================================================== */
function ServersView({ servers, sensors, onAdd, onOpenServer }: {
  servers: BridgeServer[];
  sensors: LocalSensor[];
  onAdd: (name: string, endpoint: string) => void;
  onOpenServer: (id: string) => void;
}) {
  const [connecting, setConnecting] = useState(false);
  return (
    <BridgeBody>
      <BridgeHeader
        title="Servers"
        subtitle="Upstream servers this bridge forwards into"
        rightActions={
          <button onClick={() => setConnecting(true)} style={serverPrimaryBtn}>
            <Plus size={14} /> Add New Server
          </button>
        }
      />

      <BridgeHealthStrip servers={servers} sensors={sensors} />

      {servers.length === 0 ? (
        <SetupPanel onStart={() => setConnecting(true)} />
      ) : (
        <ServerCards servers={servers} sensors={sensors} onPick={(s) => onOpenServer(s.id)} />
      )}

      {connecting && (
        <SensorConnectionDrawer
          onClose={() => setConnecting(false)}
          onPaired={(name, endpoint) => { setConnecting(false); onAdd(name, endpoint); }}
        />
      )}
    </BridgeBody>
  );
}

/* =====================================================================
   CONFIGURATION VIEW — the bridge's ingestion / normalisation role and
   the army-side Beam optical receiver. Mirrors the Sensors/Servers
   header + body wrappers; sections rendered as dashCard cards.
   ===================================================================== */

/* Subtle protocol pill used in the Ingestion section. */
function ProtocolPill({ label }: { label: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      padding: "5px 10px", borderRadius: "var(--radius-pill)",
      border: "1px solid var(--border)", backgroundColor: "var(--secondary)",
      fontFamily: FG, fontSize: 12, fontWeight: 500, color: "var(--foreground)",
      whiteSpace: "nowrap",
    }}>
      <Check size={12} color="#10b981" /> {label}
    </span>
  );
}

/* EDGE-style toggle switch (local state, controlled by parent). */
function EdgeToggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{label}</span>
      <button onClick={onClick} role="switch" aria-checked={on} aria-label={label}
        style={{
          width: 36, height: 20, borderRadius: 999, flexShrink: 0,
          border: "1px solid var(--border)",
          backgroundColor: on ? "var(--primary)" : "var(--muted)",
          position: "relative", cursor: "pointer", padding: 0,
          transition: "background-color 120ms",
        }}>
        <span style={{
          position: "absolute", top: 1, left: on ? 17 : 1,
          width: 16, height: 16, borderRadius: 999,
          backgroundColor: "var(--card)", boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
          transition: "left 120ms",
        }} />
      </button>
    </div>
  );
}

const INGEST_PROTOCOLS = ["Asterix CAT-48", "RTSP", "AMQP", "MQTT", "Custom JSON"];

/* Beam receiver result-chip pattern — DETERMINISTIC. First few frames are
   missed (red) while the optical link settles, then a continuous green run.
   true = decoded (green), false = missed (red). */
const BEAM_PATTERN: boolean[] = [
  false, true, false, false, true, false, true, true, true, true,
  true, true, true, true, true, true, true, true, true, true,
  true, true, true, true, true, true, true, true, true, true,
];
const BEAM_DECODED = "#10b981";
const BEAM_MISSED  = "#dc2626";

/* Read-only routing matrix — health dots only. Routing is fixed here; the
   only interactive surface in Configuration is the Beam-receiver test. */
function RoutingMatrix({ servers, sensors }: { servers: BridgeServer[]; sensors: LocalSensor[] }) {
  const states = sensors.map((s) => linkState(s, servers));
  const sLive  = states.filter((s) => s === "live").length;
  const sLocal = states.filter((s) => s === "local").length;
  const sDeg   = states.filter((s) => s === "degraded").length;
  const sDown  = states.filter((s) => s === "down").length;
  return (
    <div style={dashCard}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={dashCardTitle}>Routing · sensor → server</div>
        <div style={{ display: "flex", gap: 16 }}>
          <HealthLegend color={STATE_THEME.live.dot}     label="Live"     n={sLive} />
          <HealthLegend color={STATE_THEME.local.dot}    label="Local"    n={sLocal} />
          <HealthLegend color={STATE_THEME.degraded.dot} label="Degraded" n={sDeg} />
          <HealthLegend color={STATE_THEME.down.dot}     label="Down"     n={sDown} />
        </div>
      </div>
      {servers.length === 0 ? (
        <div style={{ fontSize: 13, color: "var(--muted-foreground)", padding: "12px 0" }}>No servers paired.</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontFamily: FG, tableLayout: "fixed" }}>
            <thead>
              <tr>
                <th style={matrixCorner}>Sensor</th>
                {servers.map((srv) => (
                  <th key={srv.id} style={matrixColHead} title={srv.endpoint}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <Dot color={STATE_THEME[srv.status].dot} />
                      {srv.name.split(".")[0]}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sensors.map((s) => (
                <tr key={s.id}>
                  <td style={matrixRowHead}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Dot color={STATE_THEME[linkState(s, servers)].dot} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", whiteSpace: "nowrap" }}>{s.name}</div>
                        <div style={{ ...codeStyle, fontSize: 12, color: "var(--muted-foreground)" }}>{s.id}</div>
                      </div>
                    </div>
                  </td>
                  {servers.map((srv) => {
                    const st = linkStateFor(s, srv);
                    return (
                      <td key={srv.id} style={matrixCell}
                        title={st ? `${s.name} → ${srv.name}: ${STATE_THEME[st].label}` : `${s.name} not routed to ${srv.name}`}>
                        {st
                          ? <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: "50%", backgroundColor: STATE_THEME[st].dot }} />
                          : <span style={{ color: "var(--muted-foreground)", opacity: 0.4 }}>—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
        Read-only health view — each dot is a sensor → server link state.
      </div>
    </div>
  );
}

function ConfigurationView({ servers, sensors }: {
  servers: BridgeServer[]; sensors: LocalSensor[];
}) {
  // Edge-processing toggles — default ON.
  const [dedup, setDedup]   = useState(true);
  const [unit, setUnit]     = useState(true);
  const [quality, setQuality] = useState(true);

  // Beam receiver test state.
  const [beamPhase, setBeamPhase] = useState<"idle" | "running">("idle");
  const [beamCount, setBeamCount] = useState(0); // how many chips have streamed in

  useEffect(() => {
    if (beamPhase !== "running") return;
    const iv = setInterval(() => {
      setBeamCount((c) => {
        const next = c + 1;
        if (next >= BEAM_PATTERN.length) clearInterval(iv);
        return Math.min(next, BEAM_PATTERN.length);
      });
    }, 160);
    return () => clearInterval(iv);
  }, [beamPhase]);

  const startBeam = () => { setBeamCount(0); setBeamPhase("running"); };
  const stopBeam  = () => { setBeamPhase("idle"); setBeamCount(0); };

  const chips = BEAM_PATTERN.slice(0, beamCount);
  const last8 = chips.slice(-8);
  const verified = chips.length === BEAM_PATTERN.length && last8.length === 8 && last8.every(Boolean);

  const fwdEndpoint = servers[0]?.endpoint ?? SERVER_ENDPOINT;

  return (
    <BridgeBody>
      <BridgeHeader
        title="Configuration"
        subtitle="Ingestion, normalisation, routing & Beam receiver"
      />

      <BridgeHealthStrip servers={servers} sensors={sensors} />

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* a) Ingestion */}
        <div style={dashCard}>
          <div style={dashCardTitle}>Ingestion</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {INGEST_PROTOCOLS.map((p) => <ProtocolPill key={p} label={p} />)}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            Accepts any sensor protocol — 5 adapters enabled.
          </div>
        </div>

        {/* b) Normalisation */}
        <div style={dashCard}>
          <div style={dashCardTitle}>Normalisation</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <CardRow k="Output schema" v="Atmos Track Schema v2.1" />
            <CardRow k="Profile version" v="2.1.0" />
          </div>
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: 0.4 }}>
              Edge processing
            </div>
            <EdgeToggle on={dedup}   onClick={() => setDedup((v) => !v)}     label="Deduplication" />
            <EdgeToggle on={unit}    onClick={() => setUnit((v) => !v)}      label="Unit normalisation" />
            <EdgeToggle on={quality} onClick={() => setQuality((v) => !v)}   label="Quality scoring" />
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            Normalisation happens at the edge; Command receives clean, structured tracks.
          </div>
        </div>

        {/* c) Forwarding */}
        <div style={dashCard}>
          <div style={dashCardTitle}>Forwarding</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <CardRow k="Army-network endpoint" v={<Code>{fwdEndpoint}</Code>} />
            <CardRow k="Transport" v="Apache Kafka 3.6" />
            <CardRow k="Bridge ID" v={<Code>{BRIDGE_ID}</Code>} />
            <CardRow k="AOR" v={BRIDGE_AOR} />
          </div>
        </div>

        {/* d) Routing — read-only health matrix */}
        <RoutingMatrix servers={servers} sensors={sensors} />

        {/* e) Beam receiver */}
        <div style={dashCard}>
          <div style={dashCardTitle}>Beam Receiver</div>
          <div style={{ fontSize: 13, color: "var(--muted-foreground)", lineHeight: 1.5 }}>
            Army-side optical receiver. Commission the link by reading a stream of optical QR frames.
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>
              <Dot color={beamPhase === "running" ? "#f59e0b" : verified ? BEAM_DECODED : "#94a3b8"} />
              {beamPhase === "running" ? "Viewing QRs" : verified ? "Verified" : "Idle"}
            </span>
            {beamPhase === "idle" ? (
              <button onClick={startBeam} style={serverPrimaryBtn}>
                Start testing
              </button>
            ) : (
              <button onClick={stopBeam} style={{ ...serverGhostBtn, border: "none", backgroundColor: "transparent" }}>
                Stop
              </button>
            )}
          </div>

          {beamPhase === "running" && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {chips.map((ok, i) => (
                <span key={i} style={{
                  width: 14, height: 14, borderRadius: 3,
                  backgroundColor: ok ? BEAM_DECODED : BEAM_MISSED,
                }} />
              ))}
            </div>
          )}

          {beamPhase === "running" && !verified && (
            <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
              Receiver is reading optical frames — greens = decoded, reds = missed.
            </div>
          )}

          {verified && (
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 12px", borderRadius: "var(--radius-button)",
              backgroundColor: "#10b98112", border: "1px solid #10b98140",
              fontSize: 13, fontWeight: 600, color: "var(--foreground)",
            }}>
              <CheckCircle2 size={16} color={BEAM_DECODED} />
              All frames green — Beam link verified.
            </div>
          )}
        </div>
      </div>
    </BridgeBody>
  );
}

/* =====================================================================
   SENSOR TABLE — list of local sensors
   ===================================================================== */
function SensorTable({ rows, total, servers, query, onQuery, onPick }: {
  rows: LocalSensor[];
  total: number;
  servers: BridgeServer[];
  query: string;
  onQuery: (v: string) => void;
  onPick: (s: LocalSensor) => void;
}) {
  const columns: EdgeColumn<LocalSensor>[] = [
    { id: "id", header: "ID", width: 120, sortable: true, sortAccessor: (r) => r.id.toLowerCase(),
      cell: (r) => <span style={{ ...codeStyle, fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{r.id}</span> },
    { id: "name", header: "Name", width: 180, sortable: true, sortAccessor: (r) => r.name.toLowerCase(), cell: (r) => <TextCell primary={r.name} /> },
    { id: "status", header: "Status", width: 130,
      filterable: true, filterAccessor: (r) => SERVER_STATUS_LABEL[linkState(r, servers)],
      cell: (r) => {
        const st = linkState(r, servers);
        return <StatusBadge label={SERVER_STATUS_LABEL[st]} color={SERVER_STATUS_FAMILY[st]} dot />;
      } },
    { id: "operator", header: "Operator", width: 170, sortable: true, sortAccessor: (r) => operatorName(r.operator).toLowerCase(), cell: (r) => <TextCell primary={operatorName(r.operator)} /> },
    { id: "model", header: "Model", width: 170, filterable: true, filterAccessor: (r) => r.model, cell: (r) => <TextCell primary={r.model} /> },
  ];
  return (
    <EdgeTable<LocalSensor>
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      onRowClick={onPick}
      emptyState="No sensors match the current search."
    />
  );
}

/* Shared compact key/value row used by the server cards. */
function CardRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <span style={{ fontSize: 12, color: "var(--muted-foreground)", flexShrink: 0 }}>{k}</span>
      {typeof v === "string"
        ? <span style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v}</span>
        : v}
    </div>
  );
}

/* =====================================================================
   SERVER CARDS — responsive card grid (one card per upstream server)
   ===================================================================== */
function ServerCards({ servers, sensors, onPick }: {
  servers: BridgeServer[]; sensors: LocalSensor[]; onPick: (s: BridgeServer) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
      {servers.map((srv) => <ServerCard key={srv.id} srv={srv} sensors={sensors} onClick={() => onPick(srv)} />)}
    </div>
  );
}

function ServerCard({ srv, sensors, onClick }: {
  srv: BridgeServer; sensors: LocalSensor[]; onClick: () => void;
}) {
  const theme = STATE_THEME[srv.status];
  const isDown = srv.status === "down";
  const fwd = sensorsForServer(sensors, srv.id).length;
  return (
    <button onClick={onClick}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#94a3b8"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
      style={{
        textAlign: "left", cursor: "pointer", fontFamily: FG,
        backgroundColor: "var(--card)", border: "1px solid var(--border)",
        borderLeft: `3px solid ${theme.tint}`,
        borderRadius: "var(--radius-card)", boxShadow: "var(--elevation-card)",
        padding: 16, display: "flex", flexDirection: "column", gap: 12,
        transition: "border-color 120ms",
      }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{srv.name}</div>
          <div style={{ ...codeStyle, fontSize: 12, color: "var(--muted-foreground)",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{srv.endpoint}</div>
        </div>
        <StatusBadge label={SERVER_STATUS_LABEL[srv.status]} color={SERVER_STATUS_FAMILY[srv.status]} dot />
      </div>
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        <CardRow k="ID" v={srv.id} />
        <CardRow k="Sensors forwarding" v={isDown ? "—" : `${fwd} of ${sensors.length}`} />
        <CardRow k="Data Protocol" v={srv.protocol} />
      </div>
    </button>
  );
}

function Dot({ color }: { color: string }) {
  return <span style={{
    width: 8, height: 8, borderRadius: "50%", backgroundColor: color,
  }} />;
}

/* =====================================================================
   DETAIL DRAWER — flat stack of cards (no tabs)
   ===================================================================== */
/* Simulated Atmos Eye optical feed — deterministic (no Date.now/Math.random). */
function LiveStreamView({ seed }: { seed: string }) {
  return (
    <div style={{ gridColumn: "1 / -1" }}>
      <div style={{
        position: "relative", width: "100%", aspectRatio: "16 / 9",
        borderRadius: "var(--radius-card)", overflow: "hidden",
        background: "linear-gradient(135deg, #0b1220, #1f2937)",
        border: "1px solid var(--border)",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 4px)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.22)" }}>
          <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <circle cx="12" cy="12" r="9" /><path d="M12 3v6M12 15v6M3 12h6M15 12h6" />
          </svg>
        </div>
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 6, backgroundColor: "rgba(0,0,0,0.5)", color: "#fff", fontSize: 12, fontWeight: 700, letterSpacing: 0.4, fontFamily: FG }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#ef4444" }} /> LIVE
        </div>
        <div style={{ position: "absolute", bottom: 10, right: 12, color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: FG, fontVariantNumeric: "tabular-nums" }}>EYE · {seed}</div>
      </div>
    </div>
  );
}

function SensorDetailDrawer({ sensor, servers, onClose, onToggleRouting }: {
  sensor: LocalSensor;
  servers: BridgeServer[];
  onClose: () => void;
  onToggleRouting: (sensorId: string, serverId: string) => void;
}) {
  const metrics = deriveMetrics(sensor, servers);
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={sensor.name}
        subtitle={`Sensor · ${kindLabel(sensor.kind)} · ${sensor.id}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={<Code>{sensor.id}</Code>} />
          <KV k="Name"     v={sensor.name} />
          <KV k="Location" v={`${sensor.location} · ${sensor.lat.toFixed(4)}, ${sensor.lng.toFixed(4)}`} />
          <KV k="Unit"     v={sensor.unit ?? operatorRankUnit(sensor.operator).unit} />
        </DetailSection>

        <DetailSection title="Health">
          <KV k="Status"          v={STATE_THEME[metrics.state].label} />
          <KV k="Last Inspection" v={fmtDate(sensor.registeredAtMs)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <UsageHistoryChart data={usageHours(sensor.id)} />
          </div>
        </DetailSection>

        {/* Operator + Model don't apply to an Atmos Eye receiver (spec: Eye = General/Health/Data). */}
        {sensor.kind !== "EYEREC" && (
          <DetailSection title="Operator">
            <KV k="Name" v={operatorName(sensor.operator)} />
            <KV k="Rank" v={operatorRankUnit(sensor.operator).rank} />
            <KV k="Unit" v={operatorRankUnit(sensor.operator).unit} />
            <ViewDetailsRow />
          </DetailSection>
        )}

        {sensor.kind !== "EYEREC" && (
          <DetailSection title="Model">
            <KV k="Name"  v={sensor.model} />
            <KV k="Type"  v={modelTypeRange(sensor.model, sensor.kind).type} />
            <KV k="Range" v={modelTypeRange(sensor.model, sensor.kind).range} />
            <ViewDetailsRow />
          </DetailSection>
        )}

        <DetailSection title="Data">
          {sensor.kind === "EYEREC" ? (
            <>
              <KV k="Gateway Path"      v={<Code>{sensor.gatewayPath ?? "—"}</Code>} />
              <KV k="Upstream RTSP URL" v={<Code>{sensor.rtspUrl ?? "—"}</Code>} />
              <KV k="Data Protocol"     v={sensor.protocol} />
            </>
          ) : (
            <>
              <KV k="Port"          v={<Code>{sensor.port}</Code>} />
              <KV k="Data Protocol" v={sensor.protocol} />
            </>
          )}
          <div style={{ gridColumn: "1 / -1" }}>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>Data Stream · timestamped frames</div>
            <div style={{
              ...codeStyle, fontSize: 12, lineHeight: 1.7,
              padding: "10px 12px", borderRadius: "var(--radius-button)",
              border: "1px solid var(--border)", backgroundColor: "var(--secondary)",
              color: "var(--foreground)", overflowX: "auto", whiteSpace: "pre",
            }}>{streamSample(sensor).join("\n")}</div>
          </div>
          {(sensor.kind === "EO/IR" || sensor.kind === "EYEREC") && (
            <div style={{ gridColumn: "1 / -1" }}>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG, marginBottom: 8 }}>Video Stream</div>
              <LiveStreamView seed={sensor.id} />
            </div>
          )}
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/** Deterministic 3-line timestamped data-stream sample for a sensor. */
function streamSample(s: LocalSensor): string[] {
  let h = 0;
  for (let i = 0; i < s.id.length; i++) h = ((h << 5) - h + s.id.charCodeAt(i)) | 0;
  h = Math.abs(h);
  return [0, 1, 2].map((i) => {
    const d = new Date(s.registeredAtMs + (h % 1000 + i) * 1237);
    const ts = d.toISOString().slice(11, 23);
    const frame = 1000 + ((h + i * 37) % 9000);
    const bytes = 120 + ((h >> (i * 3)) % 880);
    return `${ts}  frame #${frame}  ${bytes} B`;
  });
}

/** Small pill toggle used to add/remove a sensor→server route. */
function RoutingToggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{
        flexShrink: 0,
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "5px 10px", borderRadius: "var(--radius-pill)",
        border: `1px solid ${on ? "var(--primary)" : "var(--border)"}`,
        backgroundColor: on ? "var(--primary)" : "var(--card)",
        color: on ? "var(--primary-foreground)" : "var(--muted-foreground)",
        cursor: "pointer", fontFamily: FG, fontSize: 12, fontWeight: 600,
      }}>
      {on ? <Check size={12} /> : <Plus size={12} />} {on ? "Forwarding" : "Add"}
    </button>
  );
}


/* =====================================================================
   ADD-NEW-SENSOR FORM — simple side panel, consistent with the other
   addition flows (UAS instance, C-UAS instance, VP, VA). All fields
   live in vertically-stacked cards; the bridge tests the connection
   on submit and prepends the new sensor on success.
   ===================================================================== */
const TYPE_OPTIONS: { id: SensorKind | "EYEREC"; label: string }[] = [
  { id: "RADAR",  label: "Radar" },
  { id: "EO/IR",     label: "EO/IR" },
  { id: "RF",     label: "RF" },
  { id: "EYEREC", label: "Atmos Eye" },
];
const PROTOCOL_OPTIONS = ["Asterix CAT-48", "AMQP", "RTSP", "Kafka", "MQTT", "Custom JSON"];
const PORT_OPTIONS     = ["eth0", "eth1", "USB-1", "USB-2", "ttyS0", "ttyUSB0"];
const LOCATION_OPTIONS = ["Pathankot · Sector 4", "Adampur · Sector 7", "Jalandhar · Sector 7", "Mukerian · Sector 9", "Forward post A", "Forward post B"];
const OPERATOR_OPTIONS = ["Maj S. Jadhav · 14 Sqn", "Capt R. Kapoor · 14 Sqn", "Lt A. Bose · 9 Air Def Regt", "Field unit 12", "Field unit 13"];
const MODEL_OPTIONS    = ["BEL Pirada-Mk2", "BEL Aslesha", "DRDO Drishti", "Samyukta-X", "Atmos Eye Mk-1"];
const GATEWAY_OPTIONS  = ["/gw/eye-a", "/gw/eye-b", "/gw/eye-fwd-1", "/gw/eye-fwd-2"];

/** Catalogue specs surfaced in the Model card during add-sensor. */
const MODEL_SPECS: Record<string, { kind: string; make: string; range: string }> = {
  "BEL Pirada-Mk2": { kind: "RADAR", make: "BEL",  range: "60 km" },
  "BEL Aslesha":    { kind: "RADAR", make: "BEL",  range: "50 km" },
  "DRDO Drishti":   { kind: "EO/IR",    make: "DRDO", range: "18 km" },
  "Samyukta-X":     { kind: "RF",    make: "DRDO", range: "35 km" },
  "Atmos Eye Mk-1": { kind: "Atmos Eye", make: "EDGE", range: "5 km" },
};
/** Operator identity surfaced in the Operator card during add-sensor. */
const OPERATOR_SPECS: Record<string, { rank: string; unit: string }> = {
  "Maj S. Jadhav · 14 Sqn":     { rank: "Maj",  unit: "14 Sqn" },
  "Capt R. Kapoor · 14 Sqn":    { rank: "Capt", unit: "14 Sqn" },
  "Lt A. Bose · 9 Air Def Regt": { rank: "Lt",   unit: "9 Air Def Regt" },
  "Field unit 12":              { rank: "—",    unit: "Forward Det 12" },
  "Field unit 13":              { rank: "—",    unit: "Forward Det 13" },
};
const UNIT_OPTIONS = ["14 Sqn", "11 ISR Wing", "9 Air Def Regt", "8 AD Regt", "33 AD Bde"];
function operatorName(v: string): string { return v.split(" · ")[0]; }
/** Operator Rank / Unit for the detail Operator section (falls back gracefully). */
function operatorRankUnit(v: string): { rank: string; unit: string } {
  return OPERATOR_SPECS[v] ?? { rank: "—", unit: v.split(" · ")[1] ?? "—" };
}
/** Model Type / Range for the detail Model section. */
function modelTypeRange(model: string, kind: SensorKind): { type: string; range: string } {
  const spec = MODEL_SPECS[model];
  return { type: spec?.kind ?? kindLabel(kind), range: spec?.range ?? "—" };
}

/* Catalogue/operator summary card (mirrors the inventory model card). */
function SpecCard({ title, name, rows }: { title: string; name: string; rows: [string, string][] }) {
  return (
    <div style={{
      border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
      backgroundColor: "var(--card)", boxShadow: "var(--elevation-card)",
      overflow: "hidden", fontFamily: FG,
    }}>
      <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)" }}>{title}</div>
      <div style={{ padding: "12px 14px" }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>{name}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {rows.map(([k, v]) => (
            <span key={k} style={{
              padding: "4px 8px", borderRadius: 6, border: "1px solid var(--border)",
              backgroundColor: "var(--card)", fontSize: 12, fontWeight: 500,
              color: "var(--muted-foreground)", whiteSpace: "nowrap",
            }}>{k}: {v}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddSensorWizard({ servers, onClose, onComplete }: {
  servers: BridgeServer[];
  onClose: () => void;
  onComplete: (s: LocalSensor) => void;
}) {
  const [name, setName]         = useState("");
  const [type, setType]         = useState<typeof TYPE_OPTIONS[number]["id"] | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [unit, setUnit]         = useState<string | null>(null);
  const [port, setPort]         = useState<string | null>(null);
  const [protocol, setProtocol] = useState<string | null>(null);
  const [gateway, setGateway]   = useState<string | null>(null);
  const [rtspUrl, setRtspUrl]   = useState("");
  const [model, setModel]       = useState("");
  const [operator, setOperator] = useState("");
  const isEye = type === "EYEREC";
  // Pre-select the currently-connected (live) servers as forwarding targets.
  const [forwardsTo, setForwardsTo] = useState<string[]>(
    () => servers.filter((s) => s.status === "live").map((s) => s.id));
  const toggleTarget = (id: string) =>
    setForwardsTo((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);

  const save = () => {
    if (!type) return;
    const id = `${type}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    onComplete({
      id, name: name.trim(),
      kind: type === "EYEREC" ? "EYEREC" : (type as SensorKind),
      model: model.trim() || "Pending classification",
      location: location ?? "Pending placement",
      lat: 0, lng: 0,
      unit: unit ?? undefined,
      operator: operator.trim() || "Pilot Ops",
      port: isEye ? "—" : (port ?? "eth0"),
      protocol: protocol ?? (isEye ? "Eye RTSP" : "Asterix CAT-48"),
      gatewayPath: isEye ? (gateway ?? "/gw/eye-a") : undefined,
      rtspUrl: isEye ? (rtspUrl.trim() || "rtsp://eye.local:8554/stream") : undefined,
      registeredAtMs: T0,
      firmware: "v1.0.0",
      receivingFromSensor: true,
      forwardsTo,
    });
  };

  const steps: WizardStep[] = [
    {
      title: "General",
      canNext: name.trim().length > 0 && !!type,
      content: (
        <>
          <FormField label="Name">
            <input value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Pathankot West Radar"
              style={formInputSty} autoFocus />
          </FormField>
          <FormField label="Type">
            <EdgeSelect value={type ?? ""}
              onChange={(v) => setType(v as any || null)}
              options={TYPE_OPTIONS.map((t) => ({ label: t.label, value: t.id }))}
              placeholder="Select a type…" />
          </FormField>
          <FormField label="Location">
            <EdgeSelect value={location ?? ""} onChange={(v) => setLocation(v || null)}
              options={LOCATION_OPTIONS} placeholder="Select a location…" />
          </FormField>
          <FormField label="Unit">
            <EdgeSelect value={unit ?? ""} onChange={(v) => setUnit(v || null)}
              options={UNIT_OPTIONS} placeholder="Select a unit…" />
          </FormField>
        </>
      ),
    },
    // Operator + Model don't apply to an Atmos Eye receiver (spec: Eye = General/Health/Data).
    ...(isEye ? [] : [
    {
      title: "Operator",
      content: (
        <>
          <FormField label="Operator">
            <SearchSelect value={operator} onChange={(v) => setOperator(v)}
              options={OPERATOR_OPTIONS} placeholder="Search operators…" />
          </FormField>
          {operator && OPERATOR_SPECS[operator] && (
            <SpecCard title="Operator" name={operatorName(operator)} rows={[
              ["Rank", OPERATOR_SPECS[operator].rank],
              ["Unit", OPERATOR_SPECS[operator].unit],
            ]} />
          )}
        </>
      ),
    },
    {
      title: "Model",
      content: (
        <>
          <FormField label="Model">
            <SearchSelect value={model} onChange={(v) => setModel(v)}
              options={MODEL_OPTIONS} placeholder="Search models…" />
          </FormField>
          {model && MODEL_SPECS[model] && (
            <SpecCard title="Model" name={model} rows={[
              ["Type", MODEL_SPECS[model].kind],
              ["Make", MODEL_SPECS[model].make],
              ["Range", MODEL_SPECS[model].range],
            ]} />
          )}
        </>
      ),
    },
    ]),
    {
      title: "Data",
      canNext: isEye ? (!!gateway && rtspUrl.trim().length > 0) : (!!port && !!protocol),
      content: isEye ? (
        <>
          <FormField label="Gateway path">
            <EdgeSelect value={gateway ?? ""}
              onChange={(v) => setGateway(v || null)}
              options={GATEWAY_OPTIONS} placeholder="Select a gateway path…" />
          </FormField>
          <FormField label="Upstream RTSP URL">
            <input value={rtspUrl} onChange={(e) => setRtspUrl(e.target.value)}
              placeholder="rtsp://eye.local:8554/stream" style={formInputSty} />
          </FormField>
          <FormField label="Data Protocol">
            <EdgeSelect value={protocol ?? ""}
              onChange={(v) => setProtocol(v || null)}
              options={PROTOCOL_OPTIONS} placeholder="Select a protocol…" />
          </FormField>
        </>
      ) : (
        <>
          <FormField label="Port">
            <EdgeSelect value={port ?? ""}
              onChange={(v) => setPort(v || null)}
              options={PORT_OPTIONS} placeholder="Select a port…" />
          </FormField>
          <FormField label="Data Protocol">
            <EdgeSelect value={protocol ?? ""}
              onChange={(v) => setProtocol(v || null)}
              options={PROTOCOL_OPTIONS} placeholder="Select a protocol…" />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <WizardDrawer
      title="Add New Sensor"
      completeLabel="Add Sensor"
      steps={steps}
      onClose={onClose}
      onComplete={save}
    />
  );
}


/* =====================================================================
   SENSOR CONNECTION FLOW — pairs this bridge with the Atmos Web server
   using the auth key issued there. Per the ops brief the flow is 4
   conceptual steps; we collapse them into a single, simple side panel
   with stacked cards so it matches every other addition flow in the
   app (no multi-step wizard):
     • Server          — confirm/edit the server endpoint
     • Authentication  — paste OR upload the auth key
     • Connection test — show success / failure inline
   ===================================================================== */
function SensorConnectionDrawer({ onClose, onPaired }: {
  onClose: () => void;
  onPaired?: (name: string, endpoint: string) => void;
}) {
  const [name,     setName]     = useState("");
  const [endpoint, setEndpoint] = useState("kafka://ops-aor1.atmos.local:9093");
  const [authKey,  setAuthKey]  = useState("");
  const [phase,    setPhase]    = useState<"form" | "testing" | "success" | "failed">("form");

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const onUploadClick = () => fileInputRef.current?.click();
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then((txt) => setAuthKey(txt.trim()));
    e.target.value = ""; // allow re-pick of same file
  };

  const canTest = name.trim().length > 0 && endpoint.trim().length > 0 && authKey.trim().length > 0 && phase !== "testing";

  const test = () => {
    setPhase("testing");
    setTimeout(() => {
      const ok = Math.random() > 0.2;
      setPhase(ok ? "success" : "failed");
    }, 1500);
  };

  // Primary CTA changes by phase
  let primaryLabel = "Test Connection";
  let primaryAction: () => void = test;
  let primaryDisabled = !canTest;
  if (phase === "testing") { primaryLabel = "Testing…";              primaryAction = () => {};   primaryDisabled = true; }
  if (phase === "failed")  { primaryLabel = "Re-test Connection";    primaryAction = test;       primaryDisabled = false; }
  if (phase === "success") { primaryLabel = "Save & Connect";        primaryAction = () => { onPaired ? onPaired(name, endpoint) : onClose(); }; primaryDisabled = false; }

  return (
    <div onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "rgba(15,23,42,0.45)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 360, maxWidth: "100%", height: "100%",
          backgroundColor: "var(--card)",
          boxShadow: "-12px 0 28px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column",
        }}>
        {/* Header */}
        <div style={{
          padding: "16px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", letterSpacing: -0.2 }}>
              Connect to server
            </div>
            <div style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: 4 }}>
              Pair this bridge with the Atmos Web inventory
            </div>
          </div>
          <button onClick={onClose} aria-label="Close"
            style={{
              width: 28, height: 28, padding: 0, borderRadius: "var(--radius-button)",
              border: "none", backgroundColor: "transparent",
              color: "var(--muted-foreground)", cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
            <XIcon size={18} />
          </button>
        </div>

        {/* Body — stacked cards, no tabs */}
        <div style={{
          flex: 1, overflow: "auto", padding: "16px 16px 24px",
          display: "flex", flexDirection: "column", gap: 16,
          backgroundColor: "var(--card)",
        }}>
          {/* Server */}
          <FormCard title="Server">
            <FormField label="Name">
              <input value={name} onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ops AOR-1"
                style={formInputSty} autoFocus />
            </FormField>
            <FormField label="Server Endpoint">
              <input value={endpoint} onChange={(e) => setEndpoint(e.target.value)}
                placeholder="e.g. kafka://ops-aor1.atmos.local:9093"
                style={formInputSty} />
            </FormField>
            <div style={{
              fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5,
              display: "flex", alignItems: "flex-start", gap: 8,
            }}>
              <Server size={12} style={{ flexShrink: 0, marginTop: 4, color: "#a855f7" }} />
              <span>
                This is the Atmos Web server this bridge will forward
                frames into. Confirm before testing.
              </span>
            </div>
          </FormCard>

          {/* Authentication key */}
          <FormCard title="Authentication">
            <FormField label="Auth key">
              <textarea value={authKey}
                onChange={(e) => setAuthKey(e.target.value)}
                placeholder="Paste the key issued in Atmos Web (Inventory → Sensors → Add new sensor)"
                rows={4}
                style={{ ...formInputSty, resize: "vertical", fontFamily: FG, lineHeight: 1.5 }} />
            </FormField>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={onUploadClick} style={formGhostRowBtn}>
                <Upload size={12} /> Upload key file
              </button>
              {authKey && (
                <button onClick={() => setAuthKey("")} style={formGhostRowBtn}>
                  <XIcon size={12} /> Clear
                </button>
              )}
              <input ref={fileInputRef} type="file" accept=".txt,.key,text/plain"
                onChange={onFile} style={{ display: "none" }} />
            </div>
            <div style={{
              padding: "12px 12px", borderRadius: "var(--radius-tag)",
              border: "1px dashed var(--border)", backgroundColor: "var(--muted)",
              fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5,
              display: "flex", gap: 8,
            }}>
              <KeyRound size={14} style={{ flexShrink: 0, marginTop: 4, color: "#a855f7" }} />
              <div>
                Need a key? Open the Atmos Web inventory, go to
                <strong> Sensors → Add new sensor</strong> and copy the
                generated key.
              </div>
            </div>
          </FormCard>

          {/* Connection test result */}
          {(phase === "testing" || phase === "success" || phase === "failed") && (
            <FormCard title="Connection Test">
              <div style={{
                padding: "12px 4px",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              }}>
                {phase === "testing" && (
                  <>
                    <div style={{
                      width: 36, height: 36, borderRadius: 999,
                      backgroundColor: "#a855f714",
                      border: "1px solid #a855f740",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      color: "#a855f7",
                      animation: "atmos-bridge-spin 1s linear infinite",
                    }}>
                      <Loader size={16} />
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)", textAlign: "center" }}>
                      Handshaking with <Code>{endpoint}</Code>…
                    </div>
                  </>
                )}
                {phase === "success" && (
                  <>
                    <div style={{
                      width: 44, height: 44, borderRadius: 999,
                      backgroundColor: "#10b98115",
                      border: "1px solid #10b98140",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      color: "#10b981",
                    }}>
                      <CheckCircle2 size={20} />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>Connected</div>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)", textAlign: "center", maxWidth: 240 }}>
                      Bridge paired with the server. Sensors will start forwarding on the next heartbeat.
                    </div>
                  </>
                )}
                {phase === "failed" && (
                  <>
                    <div style={{
                      width: 44, height: 44, borderRadius: 999,
                      backgroundColor: "#dc262615",
                      border: "1px solid #dc262640",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      color: "#dc2626",
                    }}>
                      <XCircle size={20} />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>Connection Failed</div>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)", textAlign: "center", maxWidth: 240 }}>
                      Check the endpoint and the auth key, then re-test.
                    </div>
                  </>
                )}
              </div>
            </FormCard>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 16px", borderTop: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <button onClick={primaryAction} disabled={primaryDisabled}
            style={{
              ...formPrimaryBtn,
              opacity: primaryDisabled ? 0.5 : 1,
              cursor: primaryDisabled ? "not-allowed" : "pointer",
            }}>
            {primaryLabel}
          </button>
          <button onClick={onClose}
            style={formGhostBtn}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}


