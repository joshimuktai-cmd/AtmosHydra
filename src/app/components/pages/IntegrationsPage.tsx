/**
 * IntegrationsPage — PRD §10.6
 *
 * Army-side monitoring + control for connected external/edge subsystems
 * feeding Atmos Web. Phase 1 lists only `Atmos Bridge` receiver-side
 * instances but the layout is reusable for future integration types.
 */

import React, { useEffect, useState } from "react";
import {
  Cable, Play, Pause, Plus, X,
} from "lucide-react";
import {
  getBridgeInstances, subscribeBridgeInstances, setBridgeControlState,
  addBridgeInstance,
  type BridgeInstance, type BridgeStatus, type BridgeControlState,
  type NewBridgeInstanceInput,
} from "../../data/integrations";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV,
  DetailFooter, warnFooterBtn, successFooterBtn,
} from "../shared/DetailDrawer";
import { useOperator } from "../operator/OperatorContext";
import {
  EdgeTable, TextCell, MonoCell, BadgeListCell,
  type EdgeColumn,
} from "../shared/EdgeTable";
import { type BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

export function IntegrationsPage() {
  const [, force] = useState(0);
  useEffect(() => subscribeBridgeInstances(() => force((v) => v + 1)), []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BridgeStatus | "All">("All");
  const [controlFilter, setControlFilter] = useState<BridgeControlState | "All">("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const rows = getBridgeInstances().filter((b) => {
    if (statusFilter !== "All" && b.status !== statusFilter) return false;
    if (controlFilter !== "All" && b.controlState !== controlFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return b.id.toLowerCase().includes(q)
      || b.name.toLowerCase().includes(q)
      || b.receiverDeviceId.toLowerCase().includes(q);
  });

  const counts = {
    Healthy:    getBridgeInstances().filter((b) => b.status === "Healthy").length,
    Degraded:   getBridgeInstances().filter((b) => b.status === "Degraded").length,
    Attention:  getBridgeInstances().filter((b) => b.status === "Attention").length,
    Offline:    getBridgeInstances().filter((b) => b.status === "Offline").length,
  };

  const selected = openId ? getBridgeInstances().find((b) => b.id === openId) ?? null : null;

  return (
    <div style={{
      flex: 1, overflow: "auto", backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)", padding: "20px 24px",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "var(--radius-tag)",
            backgroundColor: "#f9731615", border: "1px solid #f9731640",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}><Cable size={18} color="#f97316" /></div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Integrations</h1>
            <p style={{ fontSize: 14, color: "var(--muted-foreground)", margin: "4px 0 0" }}>
              Army-side monitoring + control for connected subsystems · {getBridgeInstances().length} Atmos Bridge instances
            </p>
          </div>
          <button onClick={() => setAddOpen(true)} style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "8px 16px", borderRadius: "var(--radius-button)", border: "none",
            backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
            fontFamily: FG, fontSize: 12, fontWeight: 700, cursor: "pointer",
          }}>
            <Plus size={12} /> New integration
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          {(["All", "Healthy", "Degraded", "Attention", "Offline"] as const).map((s) => {
            const c = s === "Healthy" ? "#10b981"
                    : s === "Degraded" ? "#f59e0b"
                    : s === "Attention" ? "#f97316"
                    : s === "Offline" ? "#64748b" : "#0f172a";
            const active = statusFilter === s;
            const count = s === "All" ? getBridgeInstances().length : counts[s];
            return (
              <button key={s} onClick={() => setStatusFilter(s)}
                style={{
                  padding: "8px 12px",
                  border: `1px solid ${active ? c : "var(--border)"}`,
                  backgroundColor: active ? `${c}10` : "var(--card)",
                  color: active ? c : "var(--foreground)",
                  borderRadius: "var(--radius-button)",
                  fontFamily: FG, fontSize: 12, fontWeight: 600, cursor: "pointer",
                  display: "inline-flex", alignItems: "center", gap: 8,
                }}>
                {s}
                <span style={{
                  padding: "0 8px", borderRadius: "var(--radius-tag)",
                  backgroundColor: active ? c : "var(--secondary)",
                  color: active ? "#fff" : "var(--muted-foreground)",
                  fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums",
                }}>{count}</span>
              </button>
            );
          })}
          <span style={{ flex: 1 }} />
          {(["All", "Running", "Paused"] as const).map((s) => {
            const active = controlFilter === s;
            return (
              <button key={s} onClick={() => setControlFilter(s)}
                style={{
                  padding: "8px 12px",
                  border: `1px solid ${active ? "#3b82f6" : "var(--border)"}`,
                  backgroundColor: active ? "#3b82f610" : "var(--card)",
                  color: active ? "#3b82f6" : "var(--foreground)",
                  borderRadius: "var(--radius-button)",
                  fontFamily: FG, fontSize: 12, fontWeight: 600, cursor: "pointer",
                }}>{s}</button>
            );
          })}
        </div>

        <EdgeTable<BridgeInstance>
          title="Atmos Bridge instances"
          count={rows.length}
          search={{
            value: search,
            onChange: setSearch,
            placeholder: "Search by instance, receiver device, or name…",
          }}
          columns={INTEGRATION_COLUMNS}
          rows={rows}
          rowKey={(b) => b.id}
          onRowClick={(b) => setOpenId(b.id)}
          selectedKey={openId}
          emptyState="No integrations match the current filters."
        />
      </div>

      {selected && (
        <BridgeInstanceDrawer instance={selected} onClose={() => setOpenId(null)} />
      )}
      {addOpen && (
        <NewIntegrationDrawer
          onClose={() => setAddOpen(false)}
          onSave={(input) => {
            const fresh = addBridgeInstance(input);
            setAddOpen(false);
            setOpenId(fresh.id);
          }}
        />
      )}
    </div>
  );
}

/* status / receive / control → badge family (preserves prior color semantics) */
function statusFamily(status: BridgeStatus): BadgeColorFamily {
  return status === "Healthy" ? "success"
       : status === "Degraded" ? "warning"
       : status === "Attention" ? "warning"
       : "gray"; // Offline
}
const fmtReceived = (ms?: number) => ms
  ? new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
      + " · "
      + new Date(ms).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  : "—";

const INTEGRATION_COLUMNS: EdgeColumn<BridgeInstance>[] = [
  {
    id: "instance", header: "Instance", width: 220,
    cell: (b) => (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{b.name}</span>
        <MonoCell id={b.id} />
      </div>
    ),
  },
  {
    id: "receiver", header: "Receiver / Camera", width: 250,
    cell: (b) => <TextCell primary={b.receiverDeviceId} secondary={b.linkedCamera} />,
  },
  {
    id: "status", header: "Status", width: 120,
    filterable: true, filterAccessor: (b) => b.status,
    cell: (b) => <BadgeListCell items={[{ label: b.status, family: statusFamily(b.status) }]} />,
  },
  {
    id: "receive", header: "Receive", width: 130,
    filterable: true, filterAccessor: (b) => b.receiveState,
    cell: (b) => <TextCell primary={b.receiveState} />,
  },
  {
    id: "control", header: "Control", width: 110,
    filterable: true, filterAccessor: (b) => b.controlState,
    cell: (b) => <TextCell primary={b.controlState} />,
  },
  {
    id: "lastReceived", header: "Last received", width: 150,
    cell: (b) => <TextCell primary={fmtReceived(b.lastReceivedAtMs)} />,
  },
  {
    id: "totals", header: "Received · Delivered", width: 170,
    cell: (b) => (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 14, color: "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>
          {b.totals.received} · {b.totals.delivered}
        </span>
        {(b.totals.rejected > 0 || b.totals.duplicate > 0) && (
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            {b.totals.rejected} rej · {b.totals.duplicate} dup
          </span>
        )}
      </div>
    ),
  },
];

function BridgeInstanceDrawer({ instance, onClose }: { instance: BridgeInstance; onClose: () => void }) {
  const { can } = useOperator();
  const canControl = can("integrations.control") || can("inventory.edit");
  const flip = () => setBridgeControlState(
    instance.id,
    instance.controlState === "Running" ? "Paused" : "Running",
  );
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={instance.name}
        subtitle={`${instance.integrationType} · ${instance.receiverDeviceId}`}
        actions={<StatusPill status={instance.status} />}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Status">
          <KV k="Status"        v={instance.status} />
          <KV k="Receive state" v={instance.receiveState} />
          <KV k="Control state" v={instance.controlState} />
          <KV k="Last received" v={instance.lastReceivedAtMs ? fmtReceived(instance.lastReceivedAtMs) : "—"} />
          <KV k="Last delivered" v={instance.lastDeliveredAtMs ? fmtReceived(instance.lastDeliveredAtMs) : "—"} />
        </DetailSection>

        <DetailSection title="Identity">
          <KV k="Instance ID"      v={instance.id} />
          <KV k="Type"             v={instance.integrationType} />
          {instance.referenceCode  && <KV k="Reference code"   v={instance.referenceCode} />}
          {instance.profileVersion && <KV k="Profile version"  v={instance.profileVersion} />}
        </DetailSection>

        <DetailSection title="Receiver hardware">
          <KV k="Receiver device ID" v={instance.receiverDeviceId} />
          {instance.hardwareModel    && <KV k="Hardware model"  v={instance.hardwareModel} />}
          {instance.firmwareVersion  && <KV k="Firmware"        v={instance.firmwareVersion} />}
        </DetailSection>

        <DetailSection title="Camera / input">
          <KV k="Linked camera"     v={instance.linkedCamera || "—"} />
          {instance.cameraModel      && <KV k="Camera model"   v={instance.cameraModel} />}
          {instance.cameraResolution && <KV k="Resolution"     v={instance.cameraResolution} />}
          {typeof instance.cameraFps === "number" && <KV k="Frame rate" v={`${instance.cameraFps} fps`} />}
        </DetailSection>

        {(instance.siteLabel || instance.lat != null || instance.owningUnit || instance.custodianOperator) && (
          <DetailSection title="Site & deployment">
            {instance.siteLabel && <KV k="Site" v={instance.siteLabel} />}
            {(instance.lat != null && instance.lng != null) && (
              <KV k="Coordinates" v={`${instance.lat.toFixed(4)}, ${instance.lng.toFixed(4)}`} />
            )}
            {instance.owningUnit         && <KV k="Owning unit"     v={instance.owningUnit} />}
            {instance.custodianOperator  && <KV k="Custodian"       v={instance.custodianOperator} />}
          </DetailSection>
        )}

        {(instance.networkSegment || instance.endpointRef || instance.authRef) && (
          <DetailSection title="Network & authentication">
            {instance.networkSegment && <KV k="Network segment" v={instance.networkSegment} />}
            {instance.endpointRef    && <KV k="Endpoint"        v={instance.endpointRef} />}
            {instance.authRef        && <KV k="Auth reference"  v={instance.authRef} />}
          </DetailSection>
        )}

        {(instance.retentionDays != null || instance.autoResumeOnHeartbeat != null || instance.notes) && (
          <DetailSection title="Policy">
            {instance.retentionDays != null && <KV k="Retention" v={`${instance.retentionDays} days`} />}
            {instance.autoResumeOnHeartbeat != null && (
              <KV k="Auto-resume on heartbeat" v={instance.autoResumeOnHeartbeat ? "Enabled" : "Disabled"} />
            )}
            {instance.notes && (
              <div style={{ fontSize: 12, color: "var(--foreground)",
                whiteSpace: "pre-wrap", marginTop: 4 }}>{instance.notes}</div>
            )}
          </DetailSection>
        )}

        <DetailSection title="Totals">
          <KV k="Received"  v={String(instance.totals.received)} />
          <KV k="Verified"  v={String(instance.totals.verified)} />
          <KV k="Delivered" v={String(instance.totals.delivered)} />
          <KV k="Rejected"  v={String(instance.totals.rejected)} />
          <KV k="Duplicate" v={String(instance.totals.duplicate)} />
        </DetailSection>

        <DetailSection title="Last 14 days · daily SITREP intake">
          <MiniBars values={instance.history14d} />
        </DetailSection>

        <DetailSection title="Recent activity">
          {instance.recentEvents.length === 0 ? (
            <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>No recent events</div>
          ) : instance.recentEvents.map((e, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12,
              padding: "4px 0", fontSize: 12 }}>
              <EventDot kind={e.kind} />
              <span style={{ flex: 1 }}>
                <strong style={{ textTransform: "capitalize", marginRight: 8 }}>{e.kind}</strong>
                {e.ref && <span style={{ color: "var(--muted-foreground)",
                  fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{e.ref}</span>}
              </span>
              <span style={{ color: "var(--muted-foreground)", fontSize: 12 }}>
                {new Date(e.ts).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
                  + " · "
                  + new Date(e.ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}
        </DetailSection>

      </DetailBody>
      {canControl && (
        <DetailFooter>
          <button onClick={flip}
            style={instance.controlState === "Running" ? warnFooterBtn : successFooterBtn}>
            {instance.controlState === "Running"
              ? (<><Pause size={13} /> Pause receiving</>)
              : (<><Play size={13} /> Resume receiving</>)}
          </button>
        </DetailFooter>
      )}
    </DetailDrawer>
  );
}

function StatusPill({ status }: { status: BridgeStatus }) {
  const c = status === "Healthy" ? "#10b981"
          : status === "Degraded" ? "#f59e0b"
          : status === "Attention" ? "#f97316" : "#64748b";
  return <Pill text={status} color={c} />;
}
function Pill({ text, color }: { text: string; color: string }) {
  return (
    <span style={{
      padding: "4px 8px", borderRadius: 3,
      backgroundColor: `${color}15`, color,
      border: `1px solid ${color}40`,
      fontSize: 12, fontWeight: 700, letterSpacing: 0.3, textTransform: "uppercase",
    }}>{text}</span>
  );
}
function EventDot({ kind }: { kind: BridgeInstance["recentEvents"][number]["kind"] }) {
  const c = kind === "delivered" ? "#10b981"
          : kind === "verified"  ? "#3b82f6"
          : kind === "received"  ? "#64748b"
          : kind === "rejected"  ? "#dc2626"
          : kind === "duplicate" ? "#f59e0b"
          : "#0f172a";
  return <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: c }} />;
}

function MiniBars({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  return (
    <div style={{
      display: "flex", alignItems: "flex-end", gap: 4,
      height: 64, paddingTop: 4,
    }}>
      {values.map((v, i) => (
        <div key={i} title={`${v} on day -${values.length - 1 - i}`}
          style={{
            flex: 1, minWidth: 0,
            height: `${(v / max) * 100}%`,
            backgroundColor: i === values.length - 1 ? "#3b82f6" : "#94a3b8",
            borderRadius: 2,
          }} />
      ))}
    </div>
  );
}

/* =====================================================================
   NEW INTEGRATION FLOW — 360px sectioned drawer matching Inventory /
   Catalogue creation flows. Phase-1 supports only Atmos Bridge type.
   ===================================================================== */
function NewIntegrationDrawer({
  onClose, onSave,
}: {
  onClose: () => void;
  onSave: (input: NewBridgeInstanceInput) => void;
}) {
  // Identity
  const [name, setName] = useState("");
  const [referenceCode, setReferenceCode] = useState("");
  const [profileVersion, setProfileVersion] = useState("v1.4");
  // Receiver hardware
  const [receiverDeviceId, setReceiverDeviceId] = useState("");
  const [hardwareModel, setHardwareModel] = useState("");
  const [firmwareVersion, setFirmwareVersion] = useState("");
  // Camera
  const [linkedCamera, setLinkedCamera] = useState("");
  const [cameraModel, setCameraModel] = useState("");
  const [cameraResolution, setCameraResolution] = useState("1920x1080");
  const [cameraFps, setCameraFps] = useState("30");
  // Site
  const [siteLabel, setSiteLabel] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [owningUnit, setOwningUnit] = useState("");
  const [custodianOperator, setCustodianOperator] = useState("");
  // Network & auth
  const [networkSegment, setNetworkSegment] = useState("");
  const [endpointRef, setEndpointRef] = useState("");
  const [authRef, setAuthRef] = useState("");
  // Policy
  const [retentionDays, setRetentionDays] = useState("30");
  const [autoResumeOnHeartbeat, setAutoResumeOnHeartbeat] = useState(false);
  const [notes, setNotes] = useState("");
  // Initial state
  const [initialControlState, setInitialControlState] = useState<BridgeControlState>("Paused");

  const canSave = name.trim() && receiverDeviceId.trim();

  const handleSave = () => {
    if (!canSave) return;
    const toNum = (s: string) => {
      const n = Number(s);
      return Number.isFinite(n) ? n : undefined;
    };
    onSave({
      name: name.trim(),
      referenceCode: referenceCode.trim() || undefined,
      profileVersion: profileVersion.trim() || undefined,
      receiverDeviceId: receiverDeviceId.trim(),
      hardwareModel: hardwareModel.trim() || undefined,
      firmwareVersion: firmwareVersion.trim() || undefined,
      linkedCamera: linkedCamera.trim(),
      cameraModel: cameraModel.trim() || undefined,
      cameraResolution: cameraResolution.trim() || undefined,
      cameraFps: cameraFps.trim() ? toNum(cameraFps) : undefined,
      siteLabel: siteLabel.trim() || undefined,
      lat: lat.trim() ? toNum(lat) : undefined,
      lng: lng.trim() ? toNum(lng) : undefined,
      owningUnit: owningUnit.trim() || undefined,
      custodianOperator: custodianOperator.trim() || undefined,
      networkSegment: networkSegment.trim() || undefined,
      endpointRef: endpointRef.trim() || undefined,
      authRef: authRef.trim() || undefined,
      retentionDays: retentionDays.trim() ? toNum(retentionDays) : undefined,
      autoResumeOnHeartbeat,
      notes: notes.trim() || undefined,
      initialControlState,
    });
  };

  return (
    <div onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 80,
        backgroundColor: "rgba(15,23,42,0.45)",
        display: "flex", justifyContent: "flex-end", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: 420, maxWidth: "100%", height: "100%",
          backgroundColor: "var(--card)",
          boxShadow: "-12px 0 28px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column",
        }}>
        {/* Header */}
        <div style={{
          padding: "20px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#101828", letterSpacing: -0.2 }}>
              New integration
            </div>
            <div style={{ fontSize: 14, color: "#667085", marginTop: 4 }}>
              Atmos Bridge receiver-side instance
            </div>
          </div>
          <button onClick={onClose} style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 26, height: 26, padding: 0,
            border: "1px solid var(--border)", borderRadius: "var(--radius-button)",
            backgroundColor: "var(--card)", color: "var(--foreground)", cursor: "pointer",
          }}><X size={14} /></button>
        </div>

        {/* Body */}
        <div style={{
          flex: 1, overflow: "auto", padding: "16px 20px",
          display: "flex", flexDirection: "column", gap: 16,
          backgroundColor: "var(--background)",
        }}>
          <Section title="Integration type">
            <Field label="Type" value="Atmos Bridge" disabled
              hint="Phase 1 only supports Atmos Bridge receiver-side instances." />
            <Field label="Schema / profile version" value={profileVersion}
              onChange={setProfileVersion} placeholder="e.g. v1.4"
              hint="Must match the sender-side Atmos Eye build profile." />
          </Section>

          <Section title="Identification">
            <Field label="Instance name *" value={name} onChange={setName}
              placeholder="e.g. Bridge · Pathankot Receive" required />
            <Field label="Reference code" value={referenceCode}
              onChange={setReferenceCode}
              placeholder="e.g. PTKT-RX-01" />
          </Section>

          <Section title="Receiver hardware">
            <Field label="Receiver device ID *" value={receiverDeviceId}
              onChange={setReceiverDeviceId}
              placeholder="e.g. RX-A1-PTKT" required />
            <FieldRow>
              <Field label="Hardware model" value={hardwareModel}
                onChange={setHardwareModel} placeholder="e.g. AB-RX-200" />
              <Field label="Firmware version" value={firmwareVersion}
                onChange={setFirmwareVersion} placeholder="e.g. 2.7.1" />
            </FieldRow>
          </Section>

          <Section title="Camera / input">
            <Field label="Linked camera" value={linkedCamera}
              onChange={setLinkedCamera}
              placeholder="e.g. CAM-A1 · Receiver bay North" />
            <Field label="Camera model" value={cameraModel}
              onChange={setCameraModel} placeholder="e.g. Axis P3268-LV" />
            <FieldRow>
              <Field label="Resolution" value={cameraResolution}
                onChange={setCameraResolution} placeholder="e.g. 1920x1080" />
              <Field label="FPS" value={cameraFps}
                onChange={setCameraFps} placeholder="e.g. 30" type="number" />
            </FieldRow>
          </Section>

          <Section title="Site & deployment">
            <Field label="Site / location label" value={siteLabel}
              onChange={setSiteLabel} placeholder="e.g. Pathankot · FOB-3" />
            <FieldRow>
              <Field label="Latitude" value={lat}
                onChange={setLat} placeholder="e.g. 32.2734" type="number" />
              <Field label="Longitude" value={lng}
                onChange={setLng} placeholder="e.g. 75.6520" type="number" />
            </FieldRow>
            <Field label="Owning unit" value={owningUnit}
              onChange={setOwningUnit} placeholder="e.g. 5 RAJ RIF" />
            <Field label="Custodian / operator" value={custodianOperator}
              onChange={setCustodianOperator}
              placeholder="e.g. Capt. R. Mehta" />
          </Section>

          <Section title="Network & authentication">
            <Field label="Network segment / VLAN" value={networkSegment}
              onChange={setNetworkSegment} placeholder="e.g. VLAN-204 (RX-North)" />
            <Field label="Endpoint reference" value={endpointRef}
              onChange={setEndpointRef} placeholder="e.g. rx.ptkt.atmos.internal" />
            <Field label="Authentication ref" value={authRef}
              onChange={setAuthRef}
              placeholder="e.g. KEY-RX-A1-2026A"
              hint="Shared-secret / certificate identifier — not the secret itself." />
          </Section>

          <Section title="Policy & retention">
            <FieldRow>
              <Field label="Retention (days)" value={retentionDays}
                onChange={setRetentionDays} placeholder="e.g. 30" type="number" />
              <div /> {/* spacer */}
            </FieldRow>
            <ToggleField
              label="Auto-resume on heartbeat"
              hint="If the link drops then recovers, automatically resume receiving."
              value={autoResumeOnHeartbeat}
              onChange={setAutoResumeOnHeartbeat} />
            <Field label="Notes" value={notes} onChange={setNotes}
              placeholder="Optional context, deployment caveats, escalation contacts…"
              multiline />
          </Section>

          <Section title="Initial state">
            <SegmentField
              label="Receive on registration"
              value={initialControlState}
              options={[
                { value: "Paused",  label: "Paused (recommended)" },
                { value: "Running", label: "Running" },
              ]}
              onChange={(v) => setInitialControlState(v as BridgeControlState)} />
          </Section>

          {initialControlState === "Paused" && (
            <div style={{
              padding: "12px 16px", borderRadius: "var(--radius-card)",
              backgroundColor: "#f9731610", border: "1px solid #f9731640",
              fontSize: 12, color: "#9a3412",
              display: "flex", gap: 8, alignItems: "flex-start",
            }}>
              <Pause size={14} style={{ flexShrink: 0, marginTop: 0 }} />
              <span>
                The instance will be created in a <strong>Paused</strong> state.
                Open its detail panel and choose <strong>Resume receiving</strong> to begin intake.
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 20px", borderTop: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <button onClick={handleSave} disabled={!canSave}
            style={{
              width: "100%", height: 44, borderRadius: "var(--radius-button)", border: "none",
              backgroundColor: canSave ? "var(--primary)" : "#94a3b8",
              color: "var(--primary-foreground)", fontFamily: FG, fontSize: 14, fontWeight: 600,
              cursor: canSave ? "pointer" : "not-allowed",
            }}>Register integration</button>
          <button onClick={onClose} style={{
            width: "100%", height: 44, borderRadius: "var(--radius-button)",
            border: "1px solid #D0D5DD",
            backgroundColor: "#fff", color: "#101828",
            fontFamily: FG, fontSize: 14, fontWeight: 600, cursor: "pointer",
          }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function FieldRow({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {children}
    </div>
  );
}

function ToggleField({ label, hint, value, onChange }: {
  label: string; hint?: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, fontFamily: FG }}>
      <button type="button" onClick={() => onChange(!value)}
        style={{
          width: 36, height: 20, borderRadius: 999,
          border: "none", padding: 4,
          backgroundColor: value ? "var(--primary)" : "#D0D5DD",
          display: "flex", alignItems: "center",
          cursor: "pointer", flexShrink: 0, marginTop: 4,
        }}>
        <span style={{
          display: "block", width: 16, height: 16, borderRadius: "50%",
          backgroundColor: "#fff",
          transform: value ? "translateX(16px)" : "translateX(0)",
          transition: "transform 120ms ease",
        }} />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: "#475467" }}>{label}</div>
        {hint && <div style={{ fontSize: 12, color: "#667085", marginTop: 4 }}>{hint}</div>}
      </div>
    </div>
  );
}

function SegmentField({ label, value, options, onChange }: {
  label: string; value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={{
        fontSize: 14, fontWeight: 500, color: "#475467", marginBottom: 8,
      }}>{label}</span>
      <div style={{ display: "flex", gap: 8 }}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button key={o.value} type="button" onClick={() => onChange(o.value)}
              style={{
                flex: 1, height: 38, borderRadius: "var(--radius-button)", cursor: "pointer",
                border: `1px solid ${active ? "#0f172a" : "var(--border)"}`,
                backgroundColor: active ? "var(--primary)" : "#fff",
                color: active ? "#fff" : "#1d2939",
                fontFamily: FG, fontSize: 14, fontWeight: 600,
              }}>{o.label}</button>
          );
        })}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      border: "1px solid #F2F4F7", borderRadius: "var(--radius-card)",
      backgroundColor: "#fff", padding: "20px 24px",
      boxShadow: "0 1px 2px rgba(16,24,40,0.03), 0 6px 16px -4px rgba(16,24,40,0.04)",
    }}>
      <div style={{
        fontSize: 14, fontWeight: 700, color: "#101828",
        paddingBottom: 16, marginBottom: 4,
        borderBottom: "1px solid #EAECF0",
      }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 16 }}>
        {children}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, required, disabled, hint, type, multiline }: {
  label: string; value: string;
  onChange?: (v: string) => void;
  placeholder?: string; required?: boolean; disabled?: boolean; hint?: string;
  type?: "text" | "number";
  multiline?: boolean;
}) {
  const sharedStyle: React.CSSProperties = {
    width: "100%", boxSizing: "border-box",
    padding: multiline ? "10px 14px" : "0 14px",
    borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)",
    backgroundColor: disabled ? "#F9FAFB" : "#fff",
    color: disabled ? "#667085" : "#1d2939",
    fontFamily: FG, fontSize: 14, outline: "none",
    resize: "vertical",
  };
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={{
        fontSize: 14, fontWeight: 500, color: "#475467", marginBottom: 8,
      }}>{label}{required && <span style={{ color: "#dc2626" }}> *</span>}</span>
      {multiline ? (
        <textarea value={value} disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          rows={3}
          style={{ ...sharedStyle, minHeight: 76 }} />
      ) : (
        <input value={value} disabled={disabled}
          type={type ?? "text"}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          style={{ ...sharedStyle, height: 44 }} />
      )}
      {hint && (
        <span style={{
          fontSize: 12, color: "#667085", marginTop: 8,
        }}>{hint}</span>
      )}
    </label>
  );
}
