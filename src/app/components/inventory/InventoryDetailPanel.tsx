/**
 * InventoryDetailPanel — read-only detail surfaces for the four Inventory
 * record types (Atmos Web spec §10.4).
 *
 * UI matches the Sensors side panel pattern: stacked DetailSection cards,
 * no tab rail. Pilot Admin gets Edit / Override CTAs in the header.
 */

import React, { useEffect, useMemo, useState } from "react";
import { Activity } from "lucide-react";
import {
  type CUASInventoryItem, type SensorEmitter,
  type UASTrack, type VPCriticality,
} from "../../data/edge-atmos-pilot";
import { getDynamicTracks } from "../../data/lifecycle";
import { getSensorTypeById } from "../../data/sensor-types";
import { uasAssets } from "../../data/mock-data";
import { bridgeIdForZone, bridgeById } from "../../data/sensor-bridge";
import { historyFor } from "../../data/change-log";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV,
  EditDeleteFooter, ChangeLogRows, ViewDetailsRow,
} from "../shared/DetailDrawer";
import { Radio as RadioIcon } from "lucide-react";
import { UsageHistoryChart, usageHours } from "./UsageHistoryChart";

/* =====================================================================
   SHARED TYPES (mirror the Inventory page synthetic shapes)
   ===================================================================== */
export type UasInstanceStatus = "In flight" | "Idle" | "Under maintenance";
export interface UasInstance {
  id: string;
  assetId: string;
  catalogueTypeId: string;
  callSign: string;
  operator?: string;
  operatorRank?: string;
  operatorUnit?: string;
  deploymentPosition: string;
  unit?: string;
  zone?: string;
  telemetrySource?: string;
  status: UasInstanceStatus;
  history?: string;
  lastInspectionMs?: number;
}

export type CuasInstanceStatus = "Idle" | "Engaged" | "Under maintenance";
export interface CuasInstance extends CUASInventoryItem {
  derivedStatus: CuasInstanceStatus;
  callSign?: string;
  crew?: string;
  operatorRank?: string;
  operatorUnit?: string;
  zone?: string;
  unit?: string;
  history?: string;
  lastInspectionMs?: number;
  override?: { reason: string; at: number; by: string };
}

interface SharedProps {
  onClose: () => void;
  onEdit?: () => void;
  onOverride?: () => void;
  onDelete?: () => void;
}

/* =====================================================================
   SPEC HELPERS — resolve catalogue/operator data into the spec fields.
   ===================================================================== */
function specDate(ms?: number): string {
  if (!ms) return "—";
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
function uasModelFields(catalogueTypeId?: string) {
  const a = uasAssets.find((x) => x.id === catalogueTypeId);
  if (!a) return { name: catalogueTypeId ?? "Heron", cls: "MALE UAV", range: "350 km", maxSpeed: "55 m/s" };
  return {
    name: a.name,
    cls: a.assetClass ?? "UAV",
    range: a.rangeM != null ? `${Math.round(a.rangeM / 1000)} km` : "—",
    maxSpeed: a.maxSpeedMs != null ? `${a.maxSpeedMs} m/s` : "—",
  };
}
/** Resolve a raw operator string into Name / Rank / Unit for the spec. */
function operatorFields(raw: string, id: string, rank?: string, unit?: string) {
  const UNITS = ["14 Sqn", "11 ISR Wing", "8 AD Regt", "33 AD Bde", "2 Sqn"];
  const parts = raw.split(" · ").map((s) => s.trim());
  const namePart = parts.find((p) => /^(Maj|Capt|Lt|Sgt|Hav|Nb Sub|Col)\s/.test(p)) ?? parts[parts.length - 1] ?? raw;
  const m = namePart.match(/^(Maj|Capt|Lt|Sgt|Hav|Nb Sub|Col)\s+(.*)$/);
  const resolvedRank = rank ?? (m ? m[1] : "Operator");
  const resolvedUnit = unit ?? parts.find((p) => /Sqn|Regt|Wing|ISR|AD/.test(p)) ?? UNITS[Math.abs(hashStr(id)) % UNITS.length];
  return { name: namePart || "Maj S. Jadhav", rank: resolvedRank, unit: resolvedUnit };
}

/* =====================================================================
   UAS INSTANCE
   ===================================================================== */
export function UasInstanceDetailPanel({ record, onClose, onEdit, onDelete }: { record: UasInstance } & SharedProps) {
  const model = uasModelFields(record.catalogueTypeId);
  const operator = operatorFields(record.operator ?? "", record.id, record.operatorRank, record.operatorUnit ?? record.unit);
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.callSign || record.assetId}
        subtitle={`UAS · ${record.id} · ${record.status}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={record.id} />
          <KV k="Name"     v={record.callSign} />
          <KV k="Location" v={record.deploymentPosition} />
          <KV k="Unit"     v={record.unit} />
        </DetailSection>

        <DetailSection title="Health">
          <KV k="Status"          v={record.status} />
          <KV k="Last Inspection" v={specDate(record.lastInspectionMs)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <UsageHistoryChart data={usageHours(record.id)} />
          </div>
        </DetailSection>

        <DetailSection title="Operator">
          <KV k="Name" v={operator.name} />
          <KV k="Rank" v={operator.rank} />
          <KV k="Unit" v={operator.unit} />
          <ViewDetailsRow />
        </DetailSection>

        <DetailSection title="Model">
          <KV k="Name"      v={model.name} />
          <KV k="Class"     v={model.cls} />
          <KV k="Range"     v={model.range} />
          <KV k="Max Speed" v={model.maxSpeed} />
          <ViewDetailsRow />
        </DetailSection>

      </DetailBody>
      <EditDeleteFooter onEdit={onEdit} onDelete={onDelete} />
    </DetailDrawer>
  );
}

/* =====================================================================
   C-UAS INSTANCE
   ===================================================================== */
export function CuasInstanceDetailPanel({ record, onClose, onEdit, onOverride, onDelete }: { record: CuasInstance } & SharedProps) {
  const operator = operatorFields(record.crew ?? "", record.id, record.operatorRank, record.operatorUnit ?? record.unit);
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.name}
        subtitle={`C-UAS · ${record.id} · ${record.derivedStatus}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={record.id} />
          <KV k="Name"     v={record.name} />
          <KV k="Location" v={record.zone ?? `${record.lat.toFixed(4)}, ${record.lng.toFixed(4)}`} />
          <KV k="Unit"     v={record.unit} />
        </DetailSection>

        <DetailSection title="Health">
          <KV k="Status"          v={record.derivedStatus} />
          <KV k="Last Inspection" v={specDate(record.lastInspectionMs)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <UsageHistoryChart data={usageHours(record.id)} />
          </div>
        </DetailSection>

        <DetailSection title="Operator">
          <KV k="Name" v={operator.name} />
          <KV k="Rank" v={operator.rank} />
          <KV k="Unit" v={operator.unit} />
          <ViewDetailsRow />
        </DetailSection>

        <DetailSection title="Model">
          <KV k="Name"   v={record.name.split(" · ")[0] || "Mark-1 EW"} />
          <KV k="Class"  v={record.type} />
          <KV k="Range"  v={`${record.rangeKm} km`} />
          <KV k="Method" v={record.method} />
          <ViewDetailsRow />
        </DetailSection>

      </DetailBody>
      <EditDeleteFooter onEdit={onEdit} onDelete={onDelete} onOverride={onOverride} />
    </DetailDrawer>
  );
}

/* =====================================================================
   VP & VA (combined) — one record type with a `kind` discriminator.
   Points keep lat/lng; Areas keep a polygon.
   ===================================================================== */
export type VpVaKind = "Point" | "Area";
export interface VpVaRecord {
  id: string;
  name: string;
  kind: VpVaKind;
  criticality: VPCriticality;   // → Priority
  category: string;
  alias?: string;               // General → Alias
  defendedSector?: string;      // General → Sector
  areaName?: string;            // Geo → Area Name
  // Point geometry
  lat?: number;
  lng?: number;
  // Area geometry
  polygon?: Array<{ lat: number; lng: number }>;
  areaType?: string;
  // Operations
  occupancy?: string;
  operationalHours?: string;
  structureType?: string;
}

export function VpVaDetailPanel({
  record, onClose, onEdit, onDelete,
}: { record: VpVaRecord } & SharedProps & { onDelete?: () => void }) {
  const isPoint = record.kind === "Point";
  const center = !isPoint && record.polygon && record.polygon.length > 0 ? {
    lat: record.polygon.reduce((s, p) => s + p.lat, 0) / record.polygon.length,
    lng: record.polygon.reduce((s, p) => s + p.lng, 0) / record.polygon.length,
  } : { lat: record.lat ?? 0, lng: record.lng ?? 0 };
  const boundary = isPoint
    ? "—"
    : `${record.polygon?.length ?? 0} vertices · centroid ${center.lat.toFixed(3)}, ${center.lng.toFixed(3)}`;
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.name}
        subtitle={`Vulnerable ${isPoint ? "Point" : "Area"} · ${record.id} · ${record.criticality}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={record.id} />
          <KV k="Name"     v={record.name} />
          <KV k="Alias"    v={record.alias ?? `${record.name} (alt)`} />
          <KV k="Sector"   v={record.defendedSector} />
          <KV k="Category" v={record.category} />
        </DetailSection>

        <DetailSection title="Geo">
          <KV k="Area Name" v={record.areaName ?? record.defendedSector} />
          <KV k="Lat"       v={center.lat.toFixed(5)} />
          <KV k="Long"      v={center.lng.toFixed(5)} />
          <KV k="Boundary"  v={boundary} />
        </DetailSection>

        <DetailSection title="Operations">
          <KV k="Occupancy"        v={record.occupancy ?? "Manned"} />
          <KV k="Operational Hours" v={record.operationalHours ?? "24/7"} />
          <KV k="Structure Type"   v={record.structureType ?? "Permanent"} />
          <KV k="Priority"         v={record.criticality} />
        </DetailSection>

      </DetailBody>
      <EditDeleteFooter onEdit={onEdit} onDelete={onDelete} />
    </DetailDrawer>
  );
}

/* =====================================================================
   FOE SENSOR (intel-driven, read-only)
   ===================================================================== */
export interface FoeSensorRecord {
  id: string;
  name: string;
  kind: "RADAR" | "EO/IR" | "RF" | "EYEREC";
  model: string;
  country: string;           // owning enemy country (non-India)
  lat: number;
  lng: number;
  coverageRadiusKm?: number; // assessed sensor coverage radius
  status: "Tentative" | "Assessed" | "Confirmed";
  confidence: number;        // 0..1
  sourceType: "HUMINT" | "SIGINT" | "IMINT" | "OSINT" | "ELINT";
  sourceRef?: string;
  lastAssessedMs: number;
}

export function FoeSensorDetailPanel({
  record, onClose,
}: { record: FoeSensorRecord; onClose: () => void }) {
  const fmt = (ms: number) => new Date(ms).toLocaleDateString("en-GB",
    { day: "numeric", month: "long", year: "numeric" });
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.name}
        subtitle={`Foe Sensor · ${record.kind} · ${record.id} · ${record.status}`}
        onClose={onClose}
      />
      <DetailBody>
        {/* Sections mirror the Foe Sensor creation wizard exactly:
            Identity · General · Model · Source. */}
        <DetailSection title="Identity">
          <KV k="Record ID" v={record.id} />
          <KV k="Name"      v={record.name} />
          <KV k="Type"      v={record.kind} />
          <KV k="Country"   v={record.country ?? "Pakistan"} />
        </DetailSection>

        <DetailSection title="General">
          <KV k="Position"        v={`${record.lat.toFixed(4)}, ${record.lng.toFixed(4)}`} />
          <KV k="Coverage Radius" v={`${record.coverageRadiusKm ?? 15} km`} />
          <KV k="Status"          v={record.status} />
        </DetailSection>

        <DetailSection title="Model">
          <KV k="Model" v={record.model || "—"} />
        </DetailSection>

        <DetailSection title="Source">
          <KV k="Confidence"       v={record.confidence >= 0.8 ? "High" : record.confidence >= 0.55 ? "Med" : "Low"} />
          <KV k="Source Type"      v={record.sourceType} />
          <KV k="Source Reference" v={record.sourceRef || "—"} />
          <KV k="Last assessed"    v={fmt(record.lastAssessedMs)} />
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   SENSOR INSTANCE
   ===================================================================== */
export interface SensorInstance extends SensorEmitter {
  status: "active" | "inactive" | "degraded" | "offline";
  catalogueTypeId: string;
  protocol: string;
  zoneLabel?: string;
  unit?: string;
  azimuthDeg?: number;
  liveDataAvailable: boolean;
  integrationRef?: string;
  notes?: string;
  source?: string;
  operatorRank?: string;
  operatorUnit?: string;
  history?: string;
  lastInspectionMs?: number;
  dataStream?: string;
  videoStream?: string;
}

export function SensorInstanceDetailPanel({
  record, onClose, onEdit, onDelete,
}: { record: SensorInstance; onClose: () => void; onEdit?: () => void; onDelete?: () => void }) {
  const type = getSensorTypeById(record.catalogueTypeId);
  const modelName  = type ? `${type.make} ${type.model}` : record.catalogueTypeId;
  const modelRange = type ? `${type.typicalRangeKm} km` : "—";
  const operator   = operatorFields(record.source ?? "", record.id, record.operatorRank, record.operatorUnit ?? record.unit);
  const bridge     = bridgeById(bridgeIdForZone(record.zoneLabel));
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.name}
        subtitle={`Sensor · ${record.kind} · ${record.id}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={record.id} />
          <KV k="Name"     v={record.name} />
          <KV k="Location" v={record.zoneLabel ?? `${record.lat.toFixed(4)}, ${record.lng.toFixed(4)}`} />
          <KV k="Unit"     v={record.unit} />
        </DetailSection>

        <DetailSection title="Bridge">
          <KV k="Name" v={bridge?.aor ?? "—"} />
          <KV k="ID"   v={bridge?.id ?? "—"} />
          <ViewDetailsRow />
        </DetailSection>

        <DetailSection title="Health">
          <KV k="Status"          v={record.status} />
          <KV k="Last Inspection" v={specDate(record.lastInspectionMs)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <UsageHistoryChart data={usageHours(record.id)} />
          </div>
        </DetailSection>

        <DetailSection title="Operator">
          <KV k="Name" v={operator.name} />
          <KV k="Rank" v={operator.rank} />
          <KV k="Unit" v={operator.unit} />
          <ViewDetailsRow />
        </DetailSection>

        <DetailSection title="Model">
          <KV k="Name"  v={modelName} />
          <KV k="Type"  v={record.kind} />
          <KV k="Range" v={modelRange} />
          <ViewDetailsRow />
        </DetailSection>

        <DetailSection title="Data">
          <KV k="Data Protocol" v={record.protocol} />
          <KV k="Data Stream"   v={record.dataStream ?? record.integrationRef} />
          <KV k="Video Stream"  v={record.videoStream} />
        </DetailSection>
      </DetailBody>
      <EditDeleteFooter onEdit={onEdit} onDelete={onDelete} />
    </DetailDrawer>
  );
}

const detailLinkStyle: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  width: 28, height: 28, borderRadius: "var(--radius-button)",
  border: "1px solid var(--border)", backgroundColor: "#FFFFFF",
  color: "var(--muted-foreground)",
  textDecoration: "none",
};

/** Realtime data stream — animates a scrolling line of timestamped frames
 *  so the operator sees the bridge is actually delivering. */
function DataStreamWidget({ sensorId, live, kind }: {
  sensorId: string; live: boolean; kind: SensorInstance["kind"];
}) {
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    if (!live) { setLines([]); return; }
    const id = setInterval(() => {
      const ts = new Date().toLocaleTimeString("en-IN", { hour12: false });
      const payload = kind === "RADAR" ? `track=${Math.random().toString(36).slice(2, 6).toUpperCase()} az=${(Math.random()*360).toFixed(1)}° rng=${(Math.random()*40).toFixed(2)}km`
                    : kind === "RF"    ? `rf band=${["L","S","C","X"][Math.floor(Math.random()*4)]} pwr=${(-90 + Math.random()*40).toFixed(1)}dBm`
                    : kind === "EO/IR"    ? `frame=${Math.floor(Math.random()*9999).toString().padStart(4, "0")} fps=${(20 + Math.random()*10).toFixed(1)}`
                                       : `bytes=${(Math.random()*4096).toFixed(0)} bps`;
      setLines((cur) => [`${ts}  ${sensorId}  ${payload}`, ...cur].slice(0, 9));
    }, 900);
    return () => clearInterval(id);
  }, [live, sensorId, kind]);

  return (
    <div style={{
      backgroundColor: "#0F172A", color: "#10b981",
      borderRadius: "var(--radius-card)",
      padding: "12px 12px",
      fontFamily: "'Figtree', sans-serif",
      fontSize: 12, lineHeight: 1.6,
      minHeight: 160, maxHeight: 200, overflow: "hidden",
      fontVariantNumeric: "tabular-nums",
    }}>
      {!live && (
        <div style={{ color: "#94a3b8" }}>
          Stream paused — bridge link is not receiving.
        </div>
      )}
      {live && lines.length === 0 && (
        <div style={{ color: "#94a3b8" }}>
          <RadioIcon size={12} style={{ verticalAlign: "middle", marginRight: 8 }} />
          Awaiting next frame…
        </div>
      )}
      {lines.map((l, i) => (
        <div key={i} style={{ opacity: 1 - i * 0.08, whiteSpace: "nowrap" }}>{l}</div>
      ))}
    </div>
  );
}

/** Live stream widget — a placeholder simulating an EO/IR video feed. */
function LiveStreamWidget({ live }: { live: boolean }) {
  return (
    <div style={{
      position: "relative",
      borderRadius: "var(--radius-card)", overflow: "hidden",
      backgroundColor: "#0a0f1e",
      minHeight: 180,
      backgroundImage: live
        ? "linear-gradient(180deg, #1e293b 0%, #0f172a 60%, #020617 100%)"
        : "linear-gradient(180deg, #1e293b 0%, #020617 100%)",
    }}>
      {/* Decorative grid */}
      <svg viewBox="0 0 240 140" preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18 }}>
        <line x1="80"  y1="0"  x2="80"  y2="140" stroke="#fff" strokeWidth="0.4" />
        <line x1="160" y1="0"  x2="160" y2="140" stroke="#fff" strokeWidth="0.4" />
        <line x1="0"   y1="47" x2="240" y2="47"  stroke="#fff" strokeWidth="0.4" />
        <line x1="0"   y1="93" x2="240" y2="93"  stroke="#fff" strokeWidth="0.4" />
      </svg>
      {/* Status pill */}
      <div style={{
        position: "absolute", top: 8, left: 8,
        padding: "4px 8px", borderRadius: 999,
        backgroundColor: live ? "rgba(220,38,38,0.85)" : "rgba(15,23,42,0.85)",
        color: "#FFFFFF",
        fontFamily: "'Figtree', sans-serif",
        fontSize: 12, fontWeight: 800, letterSpacing: 0.6,
        textTransform: "uppercase",
        display: "inline-flex", alignItems: "center", gap: 4,
      }}>
        <span style={{
          width: 5, height: 5, borderRadius: 3,
          backgroundColor: "#FFFFFF",
          animation: live ? "atmos-blink 1s infinite" : undefined,
        }} />
        {live ? "Live" : "Offline"}
      </div>
      {/* Timestamp */}
      <div style={{
        position: "absolute", bottom: 8, right: 8,
        color: "rgba(255,255,255,0.85)",
        fontFamily: "'Figtree', sans-serif",
        fontSize: 12, fontWeight: 700, letterSpacing: 0.3,
        fontVariantNumeric: "tabular-nums",
      }}>
        {new Date().toLocaleTimeString("en-IN", { hour12: false })}
      </div>
    </div>
  );
}

/* =====================================================================
   SENSOR HEALTH HELPERS (inline — no separate page)
   ===================================================================== */

/* =====================================================================
   WIRING HELPERS — deterministic per-sensor port / firmware / date so
   the Web inventory and the Atmos Bridge edge view agree. Bridge ID is
   sourced from src/app/data/sensor-bridge.ts; everything else is
   keyed off the sensor's id to stay stable across reloads.
   ===================================================================== */
function bridgeIdForSensor(s: SensorInstance): string {
  return bridgeIdForZone(s.zoneLabel);
}

function portFor(s: SensorInstance): string {
  // Port assignment depends on sensor kind — radars come in on ethernet,
  // EO/IR + EYEREC on USB, RF on serial — matching the Bridge edge view.
  const i = Math.abs(hashStr(s.id)) % 2;
  if (s.kind === "RADAR")    return i === 0 ? "eth0" : "eth1";
  if (s.kind === "EO/IR")       return i === 0 ? "USB-1" : "USB-2";
  if (s.kind === "RF")       return i === 0 ? "ttyS0" : "ttyUSB0";
  return i === 0 ? "USB-1" : "USB-2";
}

function firmwareFor(s: SensorInstance): string {
  if (s.kind === "RADAR") return "v3.4.2";
  if (s.kind === "EO/IR")    return "v2.9.0";
  if (s.kind === "RF")    return "v1.8.5";
  return "v0.9.4";
}

function registeredAtFor(s: SensorInstance): string {
  // Deterministic registration date — N days before a fixed baseline
  // so the value doesn't drift between reloads.
  const T0 = 1_730_000_000_000;
  const days = (Math.abs(hashStr(s.id)) % 28) + 1;
  return new Date(T0 - days * 86_400_000).toLocaleDateString("en-GB",
    { day: "numeric", month: "long", year: "numeric" });
}

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}

function deriveSensorHealth(sensorId: string) {
  let h = 0;
  for (let i = 0; i < sensorId.length; i++) h = ((h << 5) - h + sensorId.charCodeAt(i)) | 0;
  const healthPct = 70 + (Math.abs(h) % 31);
  const uptimePct = 80 + (Math.abs(h >> 3) % 21);
  const latencyMs = 80 + (Math.abs(h >> 5) % 220);
  const heartbeatGapS = (Math.abs(h >> 7) % 30) + 1;
  const history: number[] = [];
  let s = Math.abs(h);
  for (let i = 0; i < 14; i++) {
    s = (s * 9301 + 49297) % 233280;
    history.push(75 + Math.round((s / 233280) * 25));
  }
  const label = healthPct >= 95 ? "Healthy"
              : healthPct >= 85 ? "Degraded"
              : "Attention";
  const color = label === "Healthy"  ? "#10b981"
              : label === "Degraded" ? "#f59e0b" : "#dc2626";
  return { healthPct, uptimePct, latencyMs, heartbeatGapS, history, label, color };
}

function HealthBadge({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "4px 8px", borderRadius: 3,
      backgroundColor: `${color}15`, color,
      border: `1px solid ${color}40`,
      fontFamily: "'Figtree', sans-serif", fontSize: 12, fontWeight: 800,
      letterSpacing: 0.4, textTransform: "uppercase",
    }}>
      <Activity size={10} /> {label}
    </span>
  );
}

function ContributionRow({ track }: { track: UASTrack }) {
  const c = track.classification === "Foe" ? "#dc2626"
          : track.classification === "Friendly" ? "#10b981"
          : "#f59e0b";
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 0", borderTop: "1px solid var(--border)",
      fontSize: 12,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: c, flexShrink: 0 }} />
      <span style={{
        fontFamily: "ui-monospace, monospace", fontSize: 12,
        color: "var(--muted-foreground)", flexShrink: 0,
      }}>{track.id}</span>
      <span style={{ flex: 1, minWidth: 0,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {track.uasType}
      </span>
      <span style={{ color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
        {Math.round(track.confidence * 100)}%
      </span>
    </div>
  );
}
