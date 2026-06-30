/**
 * SensorsPage — Atmos Web spec §10.5.
 *
 * Operator surface for integrated detection sensors. Phase-1 pilot supports
 * Active Radar / Passive RF / Electro-Optical only.
 *
 * Views: List · Map · Detail · Historical availability.
 * Create / Edit / Remove flows with §10.5 field groups (Identification ·
 * Deployment · Coverage · Integration · Governance).
 */

import React, { useMemo, useState } from "react";
import {
  Radio, Plus, Pencil, X, Map as MapIcon, List as ListIcon,
  Activity, AlertTriangle, BarChart3,
} from "lucide-react";
import { useOperator } from "../operator/OperatorContext";
import {
  sensors as seedSensors,
  type SensorEmitter, type SensorSource,
} from "../../data/edge-atmos-pilot";
import { auditSensor } from "../../data/audit-log";
import { RemoveDialog } from "../shared/RemoveDialog";
import { EdgeSelect } from "../shared/EdgeSelect";
import {
  EdgeTable, MonoCell, TextCell, BadgeListCell, ActionsCell,
  type EdgeColumn,
} from "../shared/EdgeTable";
import { type BadgeColorFamily } from "../shared/StatusBadge";
import {
  DetailDrawer as SharedDrawer,
  DetailHeader as SharedHeader,
  DetailBody   as SharedBody,
  DetailSection as SharedSection,
  KV as SharedKV,
} from "../shared/DetailDrawer";

const FG = "'Figtree', sans-serif";

/* ─── Extend SensorEmitter with operational metadata ─── */
export type SensorStatus = "active" | "inactive" | "degraded" | "offline";

interface SensorRecord extends SensorEmitter {
  status: SensorStatus;
  protocol: string;
  zoneLabel?: string;
  azimuthDeg?: number;
  integrationRef?: string;
  notes?: string;
  source?: string;            // authority for the entry
  /** Last 14 days availability ratio (0..1) per day, newest last */
  availability: number[];
  liveDataAvailable: boolean;
}

function seedRecord(s: SensorEmitter, status: SensorStatus, protocol: string, availability: number[]): SensorRecord {
  return {
    ...s,
    status,
    protocol,
    integrationRef: "kafka://sensor-pipeline",
    availability,
    liveDataAvailable: status === "active" || status === "degraded",
  };
}

const SEED_RECORDS: SensorRecord[] = [
  seedRecord(seedSensors[0], "active",   "Asterix CAT-48", new Array(14).fill(0).map((_, i) => i < 12 ? 1 : 0.98)),
  seedRecord(seedSensors[1], "degraded", "Asterix CAT-48", new Array(14).fill(0).map((_, i) => i < 8 ? 0.95 : 0.72)),
  seedRecord(seedSensors[2], "active",   "AMQP",            new Array(14).fill(0).map(() => 0.99)),
  seedRecord(seedSensors[3], "offline",  "RTSP",            new Array(14).fill(0).map((_, i) => i < 10 ? 0.92 : 0)),
];

export function SensorsPage() {
  const { can, identity } = useOperator();
  const canEdit   = can("sensor.edit") || can("sensor.create");
  const canRemove = can("sensor.remove");
  const auditActor = { actorId: identity.role, actorName: identity.name, actorRole: identity.role };

  const [rows, setRows]     = useState<SensorRecord[]>(SEED_RECORDS);
  const [search, setSearch] = useState("");
  const [view, setView]     = useState<"list" | "map">("list");
  const [editing, setEditing] = useState<SensorRecord | "new" | null>(null);
  const [openId, setOpenId]   = useState<string | null>(null);
  const [removing, setRemoving] = useState<SensorRecord | null>(null);

  const filtered = useMemo(() => rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return r.id.toLowerCase().includes(q) ||
           r.name.toLowerCase().includes(q) ||
           r.kind.toLowerCase().includes(q);
  }), [rows, search]);

  const selected = openId ? rows.find((r) => r.id === openId) : null;

  return (
    <div style={{
      flex: 1, overflow: "auto",
      backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)",
      padding: "20px 24px",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Sensors</h1>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", margin: "4px 0 0" }}>
              Integrated detection sensors · pilot supports Active Radar, Passive RF, Electro-Optical
            </p>
          </div>
          {canEdit && (
            <button onClick={() => setEditing("new")} style={primaryBtn("#22d3ee")}>
              <Plus size={12} /> Add sensor
            </button>
          )}
          <div style={{
            display: "flex",
            border: "1px solid var(--border)", borderRadius: 6, overflow: "hidden",
            backgroundColor: "var(--card)",
          }}>
            {([
              { v: "list" as const, icon: ListIcon, label: "List" },
              { v: "map"  as const, icon: MapIcon,  label: "Map"  },
            ]).map(({ v, icon: Icon, label }) => (
              <button key={v} onClick={() => setView(v)} style={{
                padding: "8px 12px", border: "none",
                backgroundColor: view === v ? "var(--primary)" : "transparent",
                color: view === v ? "#fff" : "var(--foreground)",
                cursor: "pointer", fontFamily: FG,
                fontSize: 12, fontWeight: 600,
                display: "flex", alignItems: "center", gap: 4,
              }}>
                <Icon size={12} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Status strip */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
          gap: 8, marginBottom: 16,
        }}>
          {(["active", "degraded", "offline", "inactive"] as SensorStatus[]).map((s) => {
            const count = rows.filter((r) => r.status === s).length;
            const c = statusColor(s);
            return (
              <div key={s} style={{
                padding: "12px 12px",
                backgroundColor: "var(--card)",
                border: `1px solid ${c}40`,
                borderTop: `2px solid ${c}`,
                borderRadius: 6,
                display: "flex", flexDirection: "column", gap: 4,
              }}>
                <span style={{
                  fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
                  color: c, textTransform: "uppercase",
                }}>{s}</span>
                <span style={{
                  fontSize: 20, fontWeight: 800, color: "var(--foreground)",
                  fontVariantNumeric: "tabular-nums",
                }}>{count}</span>
              </div>
            );
          })}
        </div>

        {view === "list" ? (
          <SensorTable rows={filtered}
            canEdit={canEdit} canRemove={canRemove}
            search={search} onSearch={setSearch}
            selectedId={openId}
            onOpen={(r) => setOpenId(r.id)}
            onEdit={(r) => setEditing(r)}
            onRemove={(r) => setRemoving(r)}
          />
        ) : (
          <SensorMap rows={filtered} onPick={(r) => setOpenId(r.id)} />
        )}
      </div>

      {/* Drill-in side panel */}
      {selected && <SensorDetailPanel sensor={selected} onClose={() => setOpenId(null)} />}

      {/* Create / Edit drawer */}
      {editing && (
        <SensorForm record={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(rec) => {
            const isNew = !rows.find((x) => x.id === rec.id);
            setRows((arr) => {
              const i = arr.findIndex((x) => x.id === rec.id);
              return i === -1 ? [rec, ...arr] : arr.map((x, j) => j === i ? rec : x);
            });
            auditSensor(auditActor, rec.id, rec.name ?? rec.id, isNew ? "created" : "edited");
            setEditing(null);
          }}
        />
      )}

      <RemoveDialog
        open={!!removing}
        recordTypeLabel="Sensor"
        recordLabel={removing ? `${removing.id} · ${removing.name}` : ""}
        warningText="Removing a sensor cuts its contribution to the fused RASP. Confirm this is the right action before proceeding."
        onCancel={() => setRemoving(null)}
        onConfirm={(reason) => {
          if (!removing) return;
          setRows((arr) => arr.filter((x) => x.id !== removing.id));
          auditSensor(auditActor, removing.id, removing.name ?? removing.id, "removed", undefined, undefined, reason);
          setRemoving(null);
        }}
      />
    </div>
  );
}

/* ─────────────── LIST ─────────────── */
/** sensor status → badge family, preserving the legacy statusColor semantics. */
function sensorStatusFamily(s: SensorStatus): BadgeColorFamily {
  return s === "active"   ? "success"     // #10b981
       : s === "degraded" ? "warning"     // #f59e0b
       : s === "offline"  ? "error"       // #dc2626
       :                    "gray";        // inactive #64748b
}
/** sensor kind → badge family, preserving the legacy kindColor semantics. */
function sensorKindFamily(k: SensorSource): BadgeColorFamily {
  return k === "RADAR" ? "cyan"           // #22d3ee
       : k === "RF"    ? "purple"          // #a855f7
       :                 "warning";        // EO/IR #f59e0b
}

function SensorTable({
  rows, canEdit, canRemove, onOpen, onEdit, onRemove,
  search, onSearch, selectedId,
}: {
  rows: SensorRecord[];
  canEdit: boolean; canRemove: boolean;
  onOpen: (r: SensorRecord) => void;
  onEdit: (r: SensorRecord) => void;
  onRemove: (r: SensorRecord) => void;
  search: string; onSearch: (v: string) => void;
  selectedId: string | null;
}) {
  const columns: EdgeColumn<SensorRecord>[] = [
    { id: "id",    header: "Sensor ID", width: 120, cell: (r) => <MonoCell id={r.id} /> },
    { id: "name",  header: "Name", width: 220,
      cell: (r) => <span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{r.name}</span> },
    { id: "type",  header: "Type", width: 100,
      filterable: true, filterAccessor: (r) => r.kind,
      cell: (r) => <TextCell primary={r.kind} /> },
    { id: "pos",   header: "Position", width: 140,
      cell: (r) => <TextCell primary={`${r.lat.toFixed(3)}, ${r.lng.toFixed(3)}`} /> },
    { id: "range", header: "Range", width: 90,
      cell: (r) => <TextCell primary={`${r.rangeKm} km`} /> },
    { id: "status", header: "Status", width: 110,
      filterable: true, filterAccessor: (r) => r.status,
      cell: (r) => <BadgeListCell items={[{ label: r.status, family: sensorStatusFamily(r.status) }]} /> },
    { id: "live", header: "Live data", width: 100,
      filterable: true, filterAccessor: (r) => r.liveDataAvailable ? "Yes" : "No",
      cell: (r) => <TextCell primary={r.liveDataAvailable ? "Yes" : "No"} /> },
    { id: "avail", header: "Availability (14 d)", width: 200,
      cell: (r) => <AvailabilitySparkline values={r.availability} /> },
    { id: "actions", header: "", align: "right", width: 90,
      cell: (r) => {
        const actions: Array<{ icon: React.ReactNode; onClick: () => void; label?: string }> = [];
        if (canEdit)   actions.push({ icon: <Pencil size={14} />, label: "Edit",   onClick: () => onEdit(r) });
        if (canRemove) actions.push({ icon: <X size={14} />,      label: "Remove", onClick: () => { if (confirm(`Remove ${r.name}?`)) onRemove(r); } });
        return <ActionsCell actions={actions} />;
      } },
  ];

  return (
    <EdgeTable<SensorRecord>
      title="Sensors"
      count={rows.length}
      search={{ value: search, onChange: onSearch, placeholder: "Search by sensor ID, name, type…" }}
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      onRowClick={onOpen}
      selectedKey={selectedId}
      emptyState="No sensors match."
    />
  );
}

/* ─────────────── MAP (simple svg) ─────────────── */
function SensorMap({ rows, onPick }: { rows: SensorRecord[]; onPick: (r: SensorRecord) => void }) {
  const BOUNDS = { latMin: 30.8, latMax: 32.6, lngMin: 74.5, lngMax: 76.5 };
  const project = (lat: number, lng: number) => ({
    x: ((lng - BOUNDS.lngMin) / (BOUNDS.lngMax - BOUNDS.lngMin)) * 100,
    y: ((BOUNDS.latMax - lat) / (BOUNDS.latMax - BOUNDS.latMin)) * 100,
  });

  return (
    <div style={{
      position: "relative",
      backgroundColor: "#0b1020",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-card)",
      height: 460, overflow: "hidden",
    }}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        {rows.map((r) => {
          const p = project(r.lat, r.lng);
          const rPct = Math.max(2, (r.rangeKm / 111) / (BOUNDS.latMax - BOUNDS.latMin) * 100 * 0.7);
          const c = kindColor(r.kind);
          return (
            <g key={r.id}>
              <circle cx={p.x} cy={p.y} r={rPct}
                fill={c} fillOpacity={r.status === "offline" ? 0.04 : 0.12}
                stroke={c} strokeWidth={0.18} strokeOpacity={r.status === "offline" ? 0.4 : 1}
                strokeDasharray={r.status === "offline" ? "0.6 0.6" : undefined} />
            </g>
          );
        })}
      </svg>
      {rows.map((r) => {
        const p = project(r.lat, r.lng);
        const c = kindColor(r.kind);
        return (
          <button key={r.id} onClick={() => onPick(r)}
            style={{
              position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
              transform: "translate(-50%, -50%)",
              width: 28, height: 28, borderRadius: 4,
              border: "2px solid #fff", backgroundColor: c,
              color: "#0f172a", fontFamily: FG,
              fontSize: 12, fontWeight: 800,
              boxShadow: `0 0 8px ${c}80`,
              cursor: "pointer",
            }}>
            {kindLabel(r.kind)}
          </button>
        );
      })}
      <div style={{
        position: "absolute", left: 12, bottom: 12,
        padding: "8px 12px",
        backgroundColor: "rgba(15,23,42,0.85)",
        border: "1px solid #475569",
        borderRadius: "var(--radius-tag)",
        fontFamily: FG, color: "#f1f5f9", fontSize: 12,
        display: "flex", gap: 12, alignItems: "center",
      }}>
        {(["RADAR", "RF", "EO/IR"] as SensorSource[]).map((k) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: kindColor(k) }} />
            <span>{k}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── DETAIL PANEL ─────────────── */
function SensorDetailPanel({
  sensor, onClose,
}: { sensor: SensorRecord; onClose: () => void }) {
  return (
    <SharedDrawer onClose={onClose}>
      <SharedHeader
        title={sensor.name}
        subtitle={`Sensor · ${sensor.kind} · ${sensor.id} · ${sensor.protocol} · ${sensor.status}`}
        onClose={onClose}
      />
      <SharedBody>
        <SharedSection title="Identification">
          <SharedKV k="Sensor ID"   v={sensor.id} />
          <SharedKV k="Sensor name" v={sensor.name} />
          <SharedKV k="Sensor type" v={sensor.kind} />
          <SharedKV k="Protocol"    v={sensor.protocol} />
        </SharedSection>

        <SharedSection title="Deployment">
          <SharedKV k="Latitude"  v={sensor.lat.toFixed(6)} />
          <SharedKV k="Longitude" v={sensor.lng.toFixed(6)} />
          {sensor.zoneLabel && <SharedKV k="Zone" v={sensor.zoneLabel} />}
          {sensor.azimuthDeg != null && <SharedKV k="Azimuth" v={`${sensor.azimuthDeg}°`} />}
        </SharedSection>

        <SharedSection title="Coverage">
          <SharedKV k="Effective range" v={`${sensor.rangeKm} km`} />
          <SharedKV k="Live data"       v={sensor.liveDataAvailable ? "Available" : "Unavailable"} />
        </SharedSection>

        <SharedSection title="Historical availability (14 d)">
          <AvailabilityChart values={sensor.availability} />
        </SharedSection>

        <SharedSection title="Integration">
          <SharedKV k="Integration ref" v={sensor.integrationRef} />
        </SharedSection>
      </SharedBody>
    </SharedDrawer>
  );
}

/* ─────────────── CREATE / EDIT FORM ─────────────── */
function SensorForm({
  record, onClose, onSave,
}: {
  record: SensorRecord | null;
  onClose: () => void;
  onSave: (r: SensorRecord) => void;
}) {
  const isEdit = !!record;
  const [d, setD] = useState<SensorRecord>(() => record ?? {
    id: `S-${Date.now().toString(36)}`,
    name: "", kind: "RADAR",
    lat: 31.5, lng: 75.5, rangeKm: 30,
    status: "active", protocol: "Asterix CAT-48",
    availability: new Array(14).fill(1), liveDataAvailable: true,
  });
  return (
    <DrawerShell title={isEdit ? `Edit sensor · ${record!.id}` : "Add sensor"}
      onClose={onClose} onSave={() => onSave(d)}
      saveLabel={isEdit ? "Save Changes" : "Add sensor"}>
      <FieldGroup title="Identification">
        <Row>
          <Field label="Sensor ID *"   value={d.id}   onChange={(v) => setD({ ...d, id: v })} placeholder="e.g. S-ADM-EO-01" required />
          <Field label="Sensor name *" value={d.name} onChange={(v) => setD({ ...d, name: v })} placeholder="e.g. Adampur EO/IR Mast" required />
        </Row>
        <Row>
          <Select label="Sensor type *" value={d.kind}
            onChange={(v) => setD({ ...d, kind: v as SensorSource })}
            options={["RADAR", "RF", "EO/IR"]} />
          <Field label="Model / protocol *" value={d.protocol}
            onChange={(v) => setD({ ...d, protocol: v })} placeholder="e.g. Asterix CAT-48" required />
        </Row>
      </FieldGroup>

      <FieldGroup title="Deployment & placement">
        <Row>
          <FieldNum label="Latitude *"  value={d.lat} onChange={(v) => setD({ ...d, lat: v })} placeholder="e.g. 31.4338" />
          <FieldNum label="Longitude *" value={d.lng} onChange={(v) => setD({ ...d, lng: v })} placeholder="e.g. 75.7589" />
        </Row>
        <Row>
          <Field    label="Zone label"  value={d.zoneLabel ?? ""} onChange={(v) => setD({ ...d, zoneLabel: v })} placeholder="e.g. North Sector A" />
          <FieldNum label="Azimuth (°)" value={d.azimuthDeg ?? 0} onChange={(v) => setD({ ...d, azimuthDeg: v })} placeholder="e.g. 270" />
        </Row>
      </FieldGroup>

      <FieldGroup title="Coverage & capability">
        <FieldNum label="Effective range (km)" value={d.rangeKm} onChange={(v) => setD({ ...d, rangeKm: v })} placeholder="e.g. 30" />
      </FieldGroup>

      <FieldGroup title="Integration">
        <Field label="Integration reference" value={d.integrationRef ?? ""}
          onChange={(v) => setD({ ...d, integrationRef: v })} placeholder="e.g. kafka://sensor-pipeline" />
        <Select label="Status at registration" value={d.status}
          onChange={(v) => setD({ ...d, status: v as SensorStatus })}
          options={["active", "degraded", "offline", "inactive"]} />
      </FieldGroup>

      <FieldGroup title="Governance">
        <Field label="Source / authority" value={d.source ?? ""}
          onChange={(v) => setD({ ...d, source: v })} placeholder="e.g. Trinetra AI Lab" />
        <Field label="Notes" value={d.notes ?? ""}
          onChange={(v) => setD({ ...d, notes: v })} placeholder="e.g. Roof-mounted, faces border" />
      </FieldGroup>
    </DrawerShell>
  );
}

/* ─────────────── helpers / primitives ─────────────── */
function statusColor(s: SensorStatus): string {
  return s === "active" ? "#10b981" : s === "degraded" ? "#f59e0b" : s === "offline" ? "#dc2626" : "#64748b";
}
function kindColor(k: SensorSource): string {
  return k === "RADAR" ? "#22d3ee" : k === "RF" ? "#a855f7" : "#f59e0b";
}
function kindLabel(k: SensorSource): string {
  return k === "RADAR" ? "R" : k === "RF" ? "F" : "E";
}

function AvailabilitySparkline({ values }: { values: number[] }) {
  return (
    <svg width="160" height="22" viewBox="0 0 160 22" preserveAspectRatio="none"
      style={{ display: "block" }}>
      {values.map((v, i) => {
        const x = (i / values.length) * 160;
        const w = 160 / values.length - 1;
        const h = Math.max(2, v * 20);
        const y = 22 - h;
        const c = v >= 0.9 ? "#10b981" : v >= 0.5 ? "#f59e0b" : "#dc2626";
        return <rect key={i} x={x} y={y} width={w} height={h} fill={c} rx={1} />;
      })}
    </svg>
  );
}

function AvailabilityChart({ values }: { values: number[] }) {
  const labels = values.map((_, i) => `D-${values.length - i - 1}`);
  return (
    <div style={{ padding: 12, backgroundColor: "var(--background)",
      border: "1px solid var(--border)", borderRadius: "var(--radius-card)" }}>
      <svg width="100%" height="120" viewBox="0 0 400 120" preserveAspectRatio="none">
        <line x1="0" y1="100" x2="400" y2="100" stroke="var(--border)" strokeWidth={1} />
        {values.map((v, i) => {
          const x = (i / values.length) * 400;
          const w = 400 / values.length - 4;
          const h = v * 100;
          const y = 100 - h;
          const c = v >= 0.9 ? "#10b981" : v >= 0.5 ? "#f59e0b" : "#dc2626";
          return (
            <g key={i}>
              <rect x={x + 2} y={y} width={w} height={h} fill={c} rx={1} />
              <text x={x + 2 + w / 2} y={118} textAnchor="middle"
                fontSize={8} fill="var(--muted-foreground)" fontFamily={FG}>
                {labels[i]}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between",
        fontSize: 12, color: "var(--muted-foreground)" }}>
        <span>Daily availability ratio</span>
        <span>0 – 100 %</span>
      </div>
    </div>
  );
}

/* ─────────────── drawer + form primitives ─────────────── */
const iconBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  width: 26, height: 26, padding: 0,
  border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
  backgroundColor: "var(--card)",
  color: "var(--foreground)", cursor: "pointer",
};
function primaryBtn(color: string): React.CSSProperties {
  return {
    display: "inline-flex", alignItems: "center", gap: 4,
    padding: "8px 16px", borderRadius: "var(--radius-button)", border: "none",
    backgroundColor: color, color: "#0f172a",
    fontFamily: FG, fontSize: 12, fontWeight: 700,
    cursor: "pointer",
  };
}
function DrawerShell({
  title, onClose, onSave, saveLabel, children,
}: {
  title: string; onClose: () => void; onSave: () => void;
  saveLabel: string; children: React.ReactNode;
}) {
  return (
    <div onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "rgba(15,23,42,0.45)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 520, maxWidth: "100%", height: "100%",
          backgroundColor: "var(--card)",
          boxShadow: "-12px 0 28px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column",
        }}>
        <div style={{
          padding: "16px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{title}</div>
          </div>
          <button onClick={onClose} style={iconBtn}><X size={14} /></button>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: "16px 20px",
          display: "flex", flexDirection: "column", gap: 16 }}>
          {children}
        </div>
        <div style={{
          padding: "12px 20px", borderTop: "1px solid var(--border)",
          backgroundColor: "var(--secondary)",
          display: "flex", gap: 8,
        }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "8px 0", borderRadius: "var(--radius-button)",
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)", color: "var(--foreground)",
            fontFamily: FG, fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>Cancel</button>
          <button onClick={onSave} style={{
            flex: 2, padding: "8px 0", borderRadius: "var(--radius-button)",
            border: "none",
            backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
            fontFamily: FG, fontSize: 12, fontWeight: 700, cursor: "pointer",
          }}>{saveLabel}</button>
        </div>
      </div>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      border: "1px solid var(--border)", borderRadius: 6,
      backgroundColor: "var(--background)",
    }}>
      <div style={{
        padding: "8px 12px", borderBottom: "1px solid var(--border)",
        fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
        textTransform: "uppercase", letterSpacing: 0.5,
        backgroundColor: "var(--secondary)",
      }}>{title}</div>
      <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {children}
      </div>
    </div>
  );
}
function KV({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between",
      padding: "4px 0", fontSize: 12, fontFamily: FG }}>
      <span style={{ color: "var(--muted-foreground)" }}>{k}</span>
      <span style={{ fontWeight: 600, color: "var(--foreground)",
        fontVariantNumeric: "tabular-nums",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        maxWidth: "60%",
      }}>{v}</span>
    </div>
  );
}
function FieldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      border: "1px solid var(--border)", borderRadius: 6,
      backgroundColor: "var(--background)",
    }}>
      <div style={{
        padding: "8px 12px", borderBottom: "1px solid var(--border)",
        fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
        textTransform: "uppercase", letterSpacing: 0.5,
        backgroundColor: "var(--secondary)",
      }}>{title}</div>
      <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
        {children}
      </div>
    </div>
  );
}
function Row({ children }: { children: React.ReactNode }) {
  const items = React.Children.toArray(children);
  return <div style={{ display: "grid", gap: 12, gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>{children}</div>;
}
function Field({ label, value, onChange, placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; required?: boolean;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4, fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)" }}>
        {label}{required && <span style={{ color: "#dc2626" }}> *</span>}
      </span>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          padding: "8px 12px", borderRadius: "var(--radius-button)",
          border: "1px solid var(--edge-gray-300)",
          backgroundColor: "var(--card)", color: "var(--foreground)",
          fontFamily: FG, fontSize: 12, outline: "none",
        }} />
    </label>
  );
}
function FieldNum({ label, value, onChange, placeholder }: {
  label: string; value: number; onChange: (v: number) => void; placeholder?: string;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4, fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)" }}>{label}</span>
      <input type="number" value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        style={{
          padding: "8px 12px", borderRadius: "var(--radius-button)",
          border: "1px solid var(--edge-gray-300)",
          backgroundColor: "var(--card)", color: "var(--foreground)",
          fontFamily: FG, fontSize: 12, outline: "none",
        }} />
    </label>
  );
}
function Select({ label, value, onChange, options }: {
  label?: string; value: string; onChange: (v: string) => void; options: string[];
}) {
  const inner = (
    <EdgeSelect value={value} onChange={onChange} options={options} width="100%" />
  );
  if (!label) return inner;
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4, fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)" }}>{label}</span>
      {inner}
    </label>
  );
}
