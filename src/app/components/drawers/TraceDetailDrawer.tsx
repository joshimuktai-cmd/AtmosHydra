import React, { useEffect } from "react";
import { Eye, Brain, ChevronRight } from "lucide-react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { traces, observations, allIntelObjects } from "../../data/mock-data";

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

function TrailRow({ icon: Icon, title, subtitle, onClick, first = false }: { icon: React.ElementType; title: string; subtitle?: string; onClick?: () => void; first?: boolean }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left" as const, padding: "12px 16px", border: "none", borderTop: first ? "none" : "1px solid var(--border)", background: "var(--card)", cursor: "pointer", fontFamily: FG }}>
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

export function TraceDetailDrawer() {
  const { drawer, setSize, openDrawer } = useDrawer();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trace = traces.find((t) => t.id === drawer.entityId);
  if (!trace) {
    return (
      <SidePanel title="Trace Detail" empty emptyMessage="Trace not found." footer={null}>
        <div />
      </SidePanel>
    );
  }

  const derivedObs = observations.filter((o) => trace.derived_from_obs.includes(o.id));
  const linkedIntel = trace.promoted_to_intel_id
    ? allIntelObjects.find((i) => i.id === trace.promoted_to_intel_id || i.intel_id === trace.promoted_to_intel_id)
    : null;

  const ts = new Date(trace.last_update);
  const formattedTime = ts.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + ts.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  const pathLen = trace.path_points ? trace.path_points.length : 0;
  let trackDistKm = 0;
  if (trace.path_points && trace.path_points.length >= 2) {
    for (let i = 1; i < trace.path_points.length; i++) {
      const dLat = trace.path_points[i].lat - trace.path_points[i - 1].lat;
      const dLng = trace.path_points[i].lng - trace.path_points[i - 1].lng;
      trackDistKm += Math.sqrt(dLat * dLat + dLng * dLng) * 111;
    }
  }

  const firstObs = derivedObs.length > 0
    ? derivedObs.reduce((a, b) => new Date(a.timestamp) < new Date(b.timestamp) ? a : b)
    : null;
  const firstSeenTime = firstObs
    ? new Date(firstObs.timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
        + " · "
        + new Date(firstObs.timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
    : "Unknown";

  return (
    <SidePanel
      title={`Trace ${trace.id}`}
      subtitle={`${trace.derived_from_obs.length} observations correlated`}
      statusBadge={{ label: trace.state, color: "var(--foreground)", bgColor: "var(--secondary)", border: "var(--border)" }}
      footer={null}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        <Section title="Summary">
          <Row label="State"        value={trace.state} />
          <Row label="Observations" value={`${trace.derived_from_obs.length} correlated`} />
          <Row label="Track Points" value={`${pathLen} waypoints`} />
          <Row label="Distance"     value={`${trackDistKm.toFixed(2)} km`} />
          <Row label="Last Update"  value={formattedTime} last />
        </Section>

        <Section title="Track Path">
          {trace.path_points && trace.path_points.length > 0 && (
            <div style={{ padding: "16px 16px", borderBottom: "1px solid var(--border)" }}>
              <div style={{ height: 120, borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", border: "1px solid var(--border)", position: "relative", overflow: "hidden" }}>
                <svg width="100%" height="100%" viewBox="0 0 300 100" preserveAspectRatio="xMidYMid meet" style={{ padding: 16 }}>
                  {trace.path_points.length >= 2 && (() => {
                    const lats = trace.path_points!.map(p => p.lat);
                    const lngs = trace.path_points!.map(p => p.lng);
                    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
                    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
                    const rangeX = maxLng - minLng || 0.001;
                    const rangeY = maxLat - minLat || 0.001;
                    const points = trace.path_points!.map(p => ({
                      x: 20 + ((p.lng - minLng) / rangeX) * 260,
                      y: 80 - ((p.lat - minLat) / rangeY) * 60,
                    }));
                    return (
                      <>
                        <polyline points={points.map(p => `${p.x},${p.y}`).join(" ")} fill="none" stroke="var(--foreground)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.5" />
                        {points.map((p, i) => (
                          <circle key={i} cx={p.x} cy={p.y} r={i === 0 || i === points.length - 1 ? 4 : 2} fill={i === 0 || i === points.length - 1 ? "var(--foreground)" : "var(--muted-foreground)"} />
                        ))}
                      </>
                    );
                  })()}
                </svg>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "var(--foreground)", display: "inline-block" }} />
                  <span style={{ fontSize: 12, fontFamily: FG, color: "var(--muted-foreground)" }}>Start / End</span>
                </div>
              </div>
            </div>
          )}
          <Row label="First Seen"      value={firstSeenTime} />
          <Row label="Promoted Intel"  value={trace.promoted_to_intel_id ?? "—"} />
          <Row label="Drop Reason"     value={trace.drop_reason ?? "—"} last />
        </Section>

        {derivedObs.length > 0 && (
          <Section title="Observations">
            {derivedObs.map((obs, i) => (
              <TrailRow key={obs.id} icon={Eye} title={obs.id} subtitle={`${obs.source_type} — ${obs.note}`} onClick={() => openDrawer("observation-detail", obs.id)} first={i === 0} />
            ))}
          </Section>
        )}

        {linkedIntel && (
          <Section title="Relationships">
            <TrailRow icon={Brain} title={linkedIntel.intel_id} subtitle={`${linkedIntel.source_type} — ${(linkedIntel.source_confidence * 100).toFixed(0)}%`} onClick={() => openDrawer("intel-detail", linkedIntel.id)} first />
          </Section>
        )}

      </div>
    </SidePanel>
  );
}
