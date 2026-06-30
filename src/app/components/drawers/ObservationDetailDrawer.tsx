import React, { useEffect } from "react";
import { Radio, ChevronRight } from "lucide-react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { observations, traces } from "../../data/mock-data";

const FG = "'Figtree', sans-serif";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)" }}>
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--card-foreground)" }}>{title}</span>
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, value, last = false }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", borderBottom: last ? "none" : "1px solid var(--border)", fontFamily: FG }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", textAlign: "right" as const, wordBreak: "break-word" as const, minWidth: 0 }}>{value}</span>
    </div>
  );
}

function TrailRow({ icon: Icon, title, subtitle, onClick }: { icon: React.ElementType; title: string; subtitle?: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left" as const, padding: "12px 16px", border: "none", borderTop: "1px solid var(--border)", background: "var(--card)", cursor: "pointer", fontFamily: FG }}>
      <div style={{ width: 28, height: 28, borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon style={{ width: 14, height: 14, color: "var(--muted-foreground)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", lineHeight: "18px" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", lineHeight: "16px", marginTop: 4 }}>{subtitle}</div>}
      </div>
      <ChevronRight style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

export function ObservationDetailDrawer() {
  const { drawer, setSize, openDrawer } = useDrawer();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const obs = observations.find((o) => o.id === drawer.entityId);
  if (!obs) {
    return (
      <SidePanel title="Observation Detail" empty emptyMessage="Observation not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const linkedTrace = obs.promoted_to_trace_id ? traces.find((t) => t.id === obs.promoted_to_trace_id) : null;

  const ts = new Date(obs.timestamp);
  const formattedTime = ts.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + ts.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  const detectionMode =
    obs.source_type === "RADAR"    ? "Active Pulse"
    : obs.source_type === "RF"     ? "Passive Scan"
    : obs.source_type === "OPTICAL" ? "EO-IR"
    : obs.source_type === "ACOUSTIC" ? "Mic Array"
    : "Human Report";

  const confidencePct = obs.confidence != null ? Math.round(obs.confidence * 100) : null;
  const signalQuality = confidencePct == null ? "Unknown" : confidencePct >= 70 ? "Good" : confidencePct >= 40 ? "Fair" : "Weak";

  return (
    <SidePanel
      title={`Observation ${obs.id}`}
      subtitle={obs.note}
      statusBadge={{ label: obs.state, color: "var(--foreground)", bgColor: "var(--secondary)", border: "var(--border)" }}
      footer={null}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        <Section title="Summary">
          <Row label="Source"     value={obs.source_type} />
          <Row label="State"      value={obs.state} />
          <Row label="Confidence" value={confidencePct != null ? `${confidencePct}%` : "N/A"} />
          <Row label="Signal"     value={signalQuality} />
          <Row label="Detection"  value={detectionMode} />
          <Row label="Observed"   value={formattedTime} last />
        </Section>

        <Section title="Location">
          <Row label="Latitude"  value={`${obs.location.lat.toFixed(4)}° N`} />
          <Row label="Longitude" value={`${obs.location.lng.toFixed(4)}° E`} />
          <Row label="Altitude"  value={obs.location.alt ? `${obs.location.alt}m AGL` : "Ground Level"} last />
        </Section>

        <Section title="Linked Trace">
          {linkedTrace ? (
            <TrailRow icon={Radio} title={linkedTrace.id} subtitle={`${linkedTrace.state} — ${linkedTrace.derived_from_obs.length} obs`} onClick={() => openDrawer("trace-detail", linkedTrace.id)} />
          ) : (
            <Row label="Status" value="No linked trace — awaiting correlation" last />
          )}
        </Section>

      </div>
    </SidePanel>
  );
}
