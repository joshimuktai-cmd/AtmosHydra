/**
 * CatalogueAssetDrawer — three distinct layouts per asset type:
 *   Counter-Drone : Identity · EW Profile · Engagement Envelope · RF Parameters · AI Flag
 *   Drone (Threat): Identity · Flight Specs · EM Vulnerability · Communication · Engagement
 *   Defender      : Identity · Performance · Engagement · Coverage · AI Flag
 */

import React, { useEffect } from "react";
import { SidePanel } from "./SidePanel";
import { useDrawer } from "./DrawerContext";
import { fullCatalogue as assets } from "../../data/mock-data";
import {
  waveColor, freqBandColor, subsystemColor, hexAlpha,
  EWFreqBandPills, EWSubsystemPills, EWWaveHeader,
} from "../shared/EWBadges";

const FG = "'Figtree', sans-serif";

function waveGeometryType(wave?: string, geometry?: string, azimuthSector?: string): "dome" | "cone" | "beam" | "pursuit" {
  if (!wave) return "cone";
  const w = wave.toUpperCase();
  if (w.includes("KINETIC") || w.includes("CRAM") || w.includes("NET")) return "pursuit";
  if (w.includes("LASER") || w.includes("HEL") || w.includes("DEW") || w.includes("HPM")) return "beam";
  if (azimuthSector && (azimuthSector.includes("360") || azimuthSector.toUpperCase() === "N/A")) return "dome";
  if (geometry) {
    const g = geometry.toLowerCase();
    if (g.includes("dome") || g.includes("hemisphere")) return "dome";
    if (g.includes("cone") || g.includes("sector"))     return "cone";
    if (g.includes("beam"))   return "beam";
    if (g.includes("pursuit")) return "pursuit";
  }
  if (w.includes("OMNI") || w.includes("COMPOSITE") || w.includes("GNSS")) return "dome";
  if (w.includes("DIRECTIONAL") || w.includes("SECTOR") || w.includes("PHASED") ||
      w.includes("C2_DENIAL") || w.includes("VIDEO_DENIAL")) return "cone";
  return "cone";
}

/* ── Shared primitives ──────────────────────────────────────────────── */

function Section({ title, right, children }: {
  title: string; right?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)", overflow: "hidden" }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 16px", borderBottom: "1px solid var(--border)", backgroundColor: "var(--secondary)",
      }}>
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "var(--muted-foreground)" }}>
          {title}
        </span>
        {right}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, value, last = false }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      gap: 12, padding: "12px 16px",
      borderBottom: last ? "none" : "1px solid var(--border)",
      fontFamily: FG,
    }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", textAlign: "right" as const, wordBreak: "break-word", minWidth: 0 }}>
        {value}
      </span>
    </div>
  );
}

function SectionDivider() {
  return <div style={{ height: 1, backgroundColor: "var(--border)", margin: "0 16px" }} />;
}

function ColoredValue({ label, color }: { label: string; color?: string }) {
  return <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color: color || "var(--foreground)" }}>{label}</span>;
}

function BadgePill({ label, tone = "default" }: { label: string; tone?: "default" | "indigo" | "amber" | "green" | "red" }) {
  const map = {
    default: { bg: "var(--badge-gray-bg)",    color: "var(--badge-gray-text)",    border: "var(--border)" },
    indigo:  { bg: "var(--badge-indigo-bg)",  color: "var(--badge-indigo-text)",  border: "transparent" },
    amber:   { bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)", border: "transparent" },
    green:   { bg: "var(--badge-success-bg)", color: "var(--badge-success-text)", border: "transparent" },
    red:     { bg: "var(--badge-error-bg)",   color: "var(--badge-error-text)",   border: "transparent" },
  };
  const s = map[tone];
  return (
    <span style={{
      display: "inline-flex", padding: "4px 8px", borderRadius: 4,
      border: `1px solid ${s.border}`, fontSize: 12, fontFamily: FG, fontWeight: 700,
      color: s.color, backgroundColor: s.bg, letterSpacing: "0.04em",
    }}>{label}</span>
  );
}

function Tag({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "4px 8px", borderRadius: 4,
      backgroundColor: hexAlpha(color, 18),
      border: `1px solid ${hexAlpha(color, 60)}`,
      fontSize: 12, fontFamily: FG, fontWeight: 700, color, whiteSpace: "nowrap" as const,
    }}>{label}</span>
  );
}

function TagsRow({ tags }: { tags: Array<{ label: string; color: string }> }) {
  if (!tags.length) return <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>—</span>;
  return (
    <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 4, justifyContent: "flex-end" }}>
      {tags.map((t) => <Tag key={t.label} {...t} />)}
    </div>
  );
}

/* ── SVG visualisations ─────────────────────────────────────────────── */

function DomeViz({ color }: { color: string }) {
  const cx = 134, cy = 128, rx = 90, ry = 18, h = 88;
  const latRings = [0.45, 0.75].map((f) => ({
    rxK: rx * Math.sqrt(1 - f * f), ryK: ry * Math.sqrt(1 - f * f), centerY: cy - f * h,
  }));
  return (
    <svg width={268} height={148} viewBox="0 0 268 148" style={{ overflow: "visible" }}>
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx+rx} ${cy}`} fill="none" stroke={color} strokeWidth={1} strokeDasharray="4 3" opacity={0.4} />
      <path d={`M ${cx-rx} ${cy} A ${rx} ${h} 0 0 1 ${cx+rx} ${cy} Z`} fill={hexAlpha(color, 15)} stroke="none" />
      <path d={`M ${cx-rx} ${cy} A ${rx} ${h} 0 0 1 ${cx+rx} ${cy}`} fill="none" stroke={color} strokeWidth={1.5} />
      {latRings.map(({ rxK, ryK, centerY }, i) => (
        <ellipse key={i} cx={cx} cy={centerY} rx={rxK} ry={ryK} fill="none" stroke={color} strokeWidth={1} opacity={0.4} />
      ))}
      <line x1={cx} y1={cy} x2={cx} y2={cy-h} stroke={color} strokeWidth={1} strokeDasharray="3 3" opacity={0.5} />
      <path d={`M ${cx-rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx+rx} ${cy}`} fill="none" stroke={color} strokeWidth={1.5} />
      <circle cx={cx} cy={cy-h} r={3} fill={color} />
      <circle cx={cx} cy={cy} r={5} fill={color} />
      <line x1={20} y1={cy} x2={248} y2={cy} stroke="var(--border)" strokeWidth={1} />
      <text x={cx} y={cy+16} textAnchor="middle" fontSize={10} fontFamily={FG} fontWeight={500} fill="var(--muted-foreground)">360° coverage</text>
    </svg>
  );
}

function parseAzimuthDeg(azimuthSector?: string, defaultDeg = 28): number {
  if (!azimuthSector) return defaultDeg;
  const m = azimuthSector.match(/(\d+)/);
  return m ? Math.min(170, Math.max(5, parseInt(m[1], 10))) : defaultDeg;
}

function ConeViz({ azimuthSector, wave, effectiveRange, range, color }: {
  azimuthSector?: string; wave?: string; effectiveRange?: number; range?: number; color: string;
}) {
  const w = (wave || "").toUpperCase();
  const defaultAz = w.includes("SECTOR") || w.includes("PHASED") ? 80 : 28;
  const azDeg = parseAzimuthDeg(azimuthSector, defaultAz);
  const ex = 134, ey = 138, rangePx = 108, effectivePx = rangePx * 0.7;
  const halfRad = (azDeg / 2) * (Math.PI / 180);
  const lx = ex - Math.sin(halfRad) * rangePx, ly = ey - Math.cos(halfRad) * rangePx;
  const rx = ex + Math.sin(halfRad) * rangePx;
  const ilx = ex - Math.sin(halfRad) * effectivePx, ily = ey - Math.cos(halfRad) * effectivePx;
  const irx = ex + Math.sin(halfRad) * effectivePx;
  const rangeLabel = range ? `${range} km` : effectiveRange ? `${(effectiveRange / 1000).toFixed(1)} km` : "";
  return (
    <svg width={268} height={148} viewBox="0 0 268 148" style={{ overflow: "visible" }}>
      {rangeLabel && <text x={ex} y={ly-8} textAnchor="middle" fontSize={10} fontFamily={FG} fontWeight={700} fill={color}>{rangeLabel}</text>}
      <path d={`M ${ex} ${ey} L ${lx} ${ly} A ${rangePx} ${rangePx} 0 0 1 ${rx} ${ly} Z`} fill={hexAlpha(color, 8)} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <path d={`M ${ilx} ${ily} A ${effectivePx} ${effectivePx} 0 0 1 ${irx} ${ily}`} fill="none" stroke={color} strokeWidth={1} strokeDasharray="5 4" />
      <line x1={ex} y1={ey} x2={ex} y2={ly} stroke={color} strokeWidth={1} strokeDasharray="4 3" opacity={0.5} />
      <line x1={20} y1={ey} x2={248} y2={ey} stroke="var(--border)" strokeWidth={1} />
      <circle cx={ex} cy={ey} r={5} fill={color} />
      <text x={ex} y={ey+16} textAnchor="middle" fontSize={10} fontFamily={FG} fontWeight={500} fill="var(--muted-foreground)">{azDeg}° azimuth</text>
    </svg>
  );
}

function BeamViz({ color }: { color: string }) {
  const sx = 22, sy = 94, tx = 246, ty = 74;
  const angle = Math.atan2(ty - sy, tx - sx), perp = angle + Math.PI / 2, off = 2;
  const dx = Math.cos(perp) * off, dy = Math.sin(perp) * off;
  return (
    <svg width={268} height={148} viewBox="0 0 268 148" style={{ overflow: "visible" }}>
      <polygon points={`${sx+dx},${sy+dy} ${sx-dx},${sy-dy} ${tx-dx},${ty-dy} ${tx+dx},${ty+dy}`} fill={hexAlpha(color, 20)} stroke="none" />
      <line x1={sx+dx} y1={sy+dy} x2={tx+dx} y2={ty+dy} stroke={color} strokeWidth={1} opacity={0.5} />
      <line x1={sx-dx} y1={sy-dy} x2={tx-dx} y2={ty-dy} stroke={color} strokeWidth={1} opacity={0.5} />
      <line x1={sx} y1={sy} x2={tx} y2={ty} stroke={color} strokeWidth={2} />
      <circle cx={sx} cy={sy} r={5} fill={color} />
      {[22, 14, 8].map((r) => (
        <circle key={r} cx={tx} cy={ty} r={r} fill="none" stroke={color} strokeWidth={1} opacity={r === 8 ? 0.9 : r === 14 ? 0.5 : 0.25} />
      ))}
      <circle cx={tx} cy={ty} r={3} fill={color} />
      <text x={134} y={130} textAnchor="middle" fontSize={10} fontFamily={FG} fontWeight={500} fill="var(--muted-foreground)">≈2° divergence</text>
    </svg>
  );
}

function PursuitViz({ color }: { color: string }) {
  const lx = 20, ly = 128, tx = 228, ty = 32;
  const cp1x = lx + 40, cp1y = ly - 20, cp2x = tx - 60, cp2y = ty + 30;
  const t = 0.65;
  const ix = Math.pow(1-t,3)*lx + 3*Math.pow(1-t,2)*t*cp1x + 3*(1-t)*t*t*cp2x + Math.pow(t,3)*tx;
  const iy = Math.pow(1-t,3)*ly + 3*Math.pow(1-t,2)*t*cp1y + 3*(1-t)*t*t*cp2y + Math.pow(t,3)*ty;
  return (
    <svg width={268} height={148} viewBox="0 0 268 148" style={{ overflow: "visible" }}>
      <rect x={lx-8} y={ly-4} width={16} height={8} rx={2} fill={hexAlpha(color, 30)} stroke={color} strokeWidth={1} />
      <path d={`M ${lx} ${ly} C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${tx} ${ty}`} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="6 3" />
      <circle cx={tx} cy={ty} r={14} fill="none" stroke={color} strokeWidth={1} opacity={0.4} />
      <circle cx={tx} cy={ty} r={8}  fill="none" stroke={color} strokeWidth={1} opacity={0.6} />
      <circle cx={tx} cy={ty} r={3}  fill={color} />
      <polygon points={`${tx},${ty-12} ${tx-4},${ty-20} ${tx+4},${ty-20}`} fill={color} opacity={0.8} />
      <circle cx={ix} cy={iy} r={5} fill={color} />
      <line x1={8} y1={ly+4} x2={80} y2={ly+4} stroke="var(--border)" strokeWidth={1} />
      <text x={134} y={140} textAnchor="middle" fontSize={10} fontFamily={FG} fontWeight={700} fill={color} letterSpacing="0.08em">KINETIC</text>
    </svg>
  );
}

function TacticalMiniViz({ asset, color }: { asset: any; color: string }) {
  const geoType = waveGeometryType(asset.wave, asset.geometry, asset.azimuthSector);
  return (
    <div style={{
      backgroundColor: "var(--secondary)", border: "1px solid var(--border)",
      borderRadius: "var(--radius)", display: "flex", justifyContent: "center",
      alignItems: "center", padding: "12px 0 8px", margin: "12px 16px",
    }}>
      {geoType === "dome"    && <DomeViz color={color} />}
      {geoType === "cone"    && <ConeViz azimuthSector={asset.azimuthSector} wave={asset.wave} effectiveRange={asset.effectiveRange} range={asset.range} color={color} />}
      {geoType === "beam"    && <BeamViz color={color} />}
      {geoType === "pursuit" && <PursuitViz color={color} />}
    </div>
  );
}

/* ── Effect state chain ─────────────────────────────────────────────── */

function EffectStateChain({ wave, color }: { wave?: string; color: string }) {
  const w = (wave || "").toUpperCase();
  const isKinetic = w.includes("KINETIC") || w.includes("CRAM") || w.includes("NET");
  const steps = isKinetic
    ? ["DETECT", "TRACK", "INTERCEPT", "NEUTRALIZED"]
    : ["EXPOSED", "ENGAGED", "DEGRADED", "DISRUPTED", "NEUTRALIZED"];
  return (
    <div style={{ padding: "12px 16px 12px", borderBottom: "1px solid var(--border)" }}>
      <div style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--muted-foreground)", letterSpacing: "0.08em", textTransform: "uppercase" as const, marginBottom: 12 }}>
        Effect Chain
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto" as const }}>
        {steps.map((step, i) => (
          <React.Fragment key={step}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: color, boxShadow: `0 0 4px ${color}66` }} />
              <span style={{ fontSize: 8, fontFamily: FG, fontWeight: 700, color: "var(--muted-foreground)", letterSpacing: "0.04em", whiteSpace: "nowrap" as const }}>{step}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, minWidth: 12, height: 1, backgroundColor: `${color}44`, margin: "0 4px", marginBottom: 12 }} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* ── EM Vulnerability bar ───────────────────────────────────────────── */

function EMVulnBar({ coeff }: { coeff: number }) {
  const pct = Math.round(coeff * 100);
  const barColor = coeff > 0.8 ? "var(--chart-red)" : coeff > 0.5 ? "var(--chart-amber)" : "var(--chart-green)";
  const label = coeff > 0.8 ? "High — readily jammed" : coeff > 0.5 ? "Moderate — partially resistant" : "Low — hardened platform";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--muted-foreground)", letterSpacing: "0.08em", textTransform: "uppercase" as const }}>EM Vulnerability</span>
        <span style={{ fontSize: 14, fontFamily: FG, fontWeight: 800, color: barColor }}>{pct}%</span>
      </div>
      <div style={{ height: 6, borderRadius: 3, backgroundColor: "var(--border)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", backgroundColor: barColor, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 500, color: barColor }}>{label}</span>
    </div>
  );
}

/* ── AI flag box ────────────────────────────────────────────────────── */

function AIFlagBox({ flag }: { flag: string }) {
  return (
    <div style={{ margin: "12px 16px", padding: "12px 12px", borderRadius: "var(--radius)", border: "1px solid var(--badge-warning-text)", backgroundColor: "var(--badge-warning-bg)" }}>
      <div style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--badge-warning-text)", letterSpacing: "0.08em", textTransform: "uppercase" as const, marginBottom: 4 }}>
        AI Intelligence Flag
      </div>
      <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 500, color: "var(--badge-warning-text)" }}>{flag}</span>
    </div>
  );
}

/* ── Prose block ────────────────────────────────────────────────────── */

function ProsePad({ text }: { text: string }) {
  return (
    <div style={{ padding: "12px 16px" }}>
      <p style={{ margin: 0, fontSize: 12, fontFamily: FG, fontWeight: 400, color: "var(--muted-foreground)", lineHeight: "20px" }}>{text}</p>
    </div>
  );
}

/* ── Helpers ────────────────────────────────────────────────────────── */

function readinessColor(r: string) {
  if (r === "Engaging")   return "var(--badge-error-text)";
  if (r === "Deployed")   return "var(--chart-green)";
  if (r === "Deploying")  return "var(--chart-amber)";
  if (r === "Patrolling") return "var(--badge-indigo-text)";
  return "var(--muted-foreground)";
}

function readinessBadgeTone(r: string): "red" | "green" | "amber" | "indigo" | "default" {
  if (r === "Engaging")   return "red";
  if (r === "Deployed")   return "green";
  if (r === "Deploying")  return "amber";
  if (r === "Patrolling") return "indigo";
  return "default";
}

function fmtRange(m: number) {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`;
}

function fmtPos(p: { lat: number; lng: number } | null): string {
  if (!p) return "Not deployed";
  return `${p.lat.toFixed(4)}°N, ${p.lng.toFixed(4)}°E`;
}

/* ── Main component ────────────────────────────────────────────────── */

export function CatalogueAssetDrawer() {
  const { drawer, setSize } = useDrawer();

  useEffect(() => {
    if (drawer.size !== "compact") setSize("compact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const asset = drawer.entityId ? assets.find((a) => a.id === drawer.entityId) : null;

  if (!asset) {
    return (
      <SidePanel
        title="Add New Asset"
        subtitle="New entry"
        statusBadge={{ label: "New", color: "var(--badge-gray-text)", bgColor: "var(--badge-gray-bg)" }}
        footer={null}
      >
        <div style={{ padding: "40px 20px", textAlign: "center", fontFamily: FG, color: "var(--muted-foreground)", fontSize: 12 }}>
          Asset creation form coming soon.
        </div>
      </SidePanel>
    );
  }

  const tone = readinessBadgeTone(asset.readiness) as any;
  const color = waveColor(asset.wave);
  const maxRange = asset.range ? asset.range * 1000 : asset.coverageRadius || 1000;

  const btnOutline: React.CSSProperties = {
    height: 34, padding: "0 12px", borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)", backgroundColor: "var(--card)",
    fontSize: 12, fontFamily: FG, fontWeight: 500, cursor: "pointer",
    color: "var(--card-foreground)",
  };

  const footer = (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button style={{ ...btnOutline, flex: 1 }}>Edit Asset</button>
    </div>
  );

  /* ────────────────── COUNTER-DRONE ────────────────── */
  if (asset.type === "Counter-Drone") {

    return (
      <SidePanel
        title={asset.name}
        subtitle={asset.id}
        statusBadge={{ label: asset.readiness, color: readinessColor(asset.readiness), bgColor: "var(--badge-gray-bg)" }}
        footer={footer}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* 1. IDENTITY */}
          <Section title="Identity" right={<BadgePill label={asset.jamType || asset.assetClass || "C-UAS"} tone="indigo" />}>
            <Row label="System ID"    value={asset.systemId} />
            <Row label="Class"        value={asset.assetClass || "—"} />
            <Row label="Manufacturer" value={asset.manufacturer || "—"} />
            <Row label="Mount"        value={asset.mount || "—"} />
            <Row label="Jam Type"     value={asset.jamType || "—"} />
            <Row label="Deployment"   value={asset.deploymentMode} />
            <Row label="Operator"     value={asset.assignedOperator || "—"} />
            <Row label="Energy"       value={asset.energy} />
            <Row label="Lock State"   value={<ColoredValue label={asset.lockState} color={asset.lockState === "Locked" ? "var(--chart-red)" : "var(--chart-green)"} />} />
            <Row label="Readiness"    value={<ColoredValue label={asset.readiness} color={readinessColor(asset.readiness)} />} />
            <Row label="Position"     value={fmtPos(asset.position)} last />
          </Section>

          {/* 2. EW PROFILE */}
          <Section title="EW Profile">
            <EWWaveHeader wave={asset.wave} geometry={asset.geometry} behavior={asset.behavior} />
            <TacticalMiniViz asset={asset} color={color} />
            <EffectStateChain wave={asset.wave} color={color} />
            {asset.frequencyBands && asset.frequencyBands.length > 0 && <EWFreqBandPills bands={asset.frequencyBands} />}
            {asset.targetSubsystems && asset.targetSubsystems.length > 0 && <EWSubsystemPills subsystems={asset.targetSubsystems} />}
            {(!asset.frequencyBands || asset.frequencyBands.length === 0) &&
             (!asset.targetSubsystems || asset.targetSubsystems.length === 0) && (
              <ProsePad text="No frequency band or subsystem data available for this asset." />
            )}
          </Section>

          {/* 3. ENGAGEMENT ENVELOPE */}
          <Section title="Engagement Envelope">
            <Row label="Max Range"      value={fmtRange(maxRange)} />
            <Row label="Effective Range" value={asset.effectiveRange ? fmtRange(asset.effectiveRange) : "—"} />
            <Row label="Azimuth"        value={asset.azimuthSector || "—"} />
            <Row label="Elevation Band" value={asset.elevationBand || "—"} />
            <Row label="Altitude Range" value={asset.altitudeRange || "—"} />
            <Row label="Response Time"  value={asset.responseTime} />
            <Row label="Peak Power"     value={asset.peakPower != null ? `${asset.peakPower.toLocaleString()} W` : "—"} last />
          </Section>

          {/* 4. RF PARAMETERS */}
          <Section title="RF Parameters">
            <Row label="Freq Band"     value={asset.frequencyBand} />
            <Row label="Coverage"      value={`${asset.coverageRadius.toLocaleString()} m`} />
            <Row label="EW Mode"       value={asset.ewMode || "—"} />
            <Row label="Distribution"  value={asset.distribution || "—"} />
            <Row label="Behavior"      value={asset.behavior || "—"} />
            <Row label="Intensity"     value={asset.intensity || "—"} />
            <Row label="Power"         value={asset.power} />
            {asset.antennaType && <Row label="Antenna Type" value={asset.antennaType} />}
            {asset.beamDivergence && <Row label="Beam Divergence" value={asset.beamDivergence} />}
            <Row label="Engagement Mode" value={asset.engagementMode} last />
          </Section>

          {/* 5. ENGAGEMENT MODES */}
          {asset.engagementModes && (
            <Section title="Engagement Modes">
              <ProsePad text={asset.engagementModes} />
            </Section>
          )}

          {/* 6. AI FLAG */}
          {asset.atmosAiFlag && (
            <Section title="AI Intelligence">
              <AIFlagBox flag={asset.atmosAiFlag} />
            </Section>
          )}

        </div>
      </SidePanel>
    );
  }

  /* ────────────────── ARMY DRONE (FRIENDLY) ────────────────── */
  if (asset.type === "Drone") {
    const hardening = asset.emVulnerabilityCoeff != null ? Math.round((1 - asset.emVulnerabilityCoeff) * 100) : null;
    const hardeningLabel = hardening != null
      ? (hardening >= 70 ? "Well Hardened" : hardening >= 45 ? "Partial Hardening" : "Susceptible")
      : null;
    const hardeningTone = hardening != null
      ? (hardening >= 70 ? "green" : hardening >= 45 ? "amber" : "red")
      : "default";
    const hardeningColor = hardening != null
      ? (hardening >= 70 ? "var(--chart-green)" : hardening >= 45 ? "var(--chart-amber)" : "var(--chart-red)")
      : "var(--muted-foreground)";

    return (
      <SidePanel
        title={asset.name}
        subtitle={asset.id}
        statusBadge={{ label: asset.readiness, color: readinessColor(asset.readiness), bgColor: "var(--badge-gray-bg)" }}
        footer={footer}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* 1. IDENTITY */}
          <Section title="Identity" right={<BadgePill label={asset.assetClass || "Army UAV"} tone="indigo" />}>
            <Row label="System ID"    value={asset.systemId} />
            <Row label="Model"        value={asset.model || "—"} />
            <Row label="Class"        value={asset.assetClass || "—"} />
            <Row label="Manufacturer" value={asset.manufacturer || "—"} />
            <Row label="Deployment"   value={asset.deploymentMode} />
            <Row label="Operator"     value={asset.assignedOperator || "—"} />
            <Row label="Readiness"    value={<ColoredValue label={asset.readiness} color={readinessColor(asset.readiness)} />} />
            <Row label="Energy"       value={asset.energy} />
            <Row label="Lock State"   value={<ColoredValue label={asset.lockState} color={asset.lockState === "Locked" ? "var(--chart-red)" : "var(--chart-green)"} />} />
            <Row label="Position"     value={fmtPos(asset.position)} last />
          </Section>

          {/* 2. FLIGHT SPECIFICATIONS */}
          <Section title="Flight Specifications">
            <Row label="Weight"        value={asset.weight || "—"} />
            <Row label="Max Speed"     value={asset.maxSpeed || "—"} />
            <Row label="Cruise Speed"  value={asset.cruiseSpeed || "—"} />
            <Row label="Endurance"     value={asset.endurance || "—"} />
            <Row label="Altitude Range" value={asset.altitudeRange || "—"} />
            <Row label="RCS (IFF)"     value={asset.radarCrossSection || "—"} />
            <Row label="Material"      value={asset.materialProfile || "—"} last />
          </Section>

          {/* 3. EM HARDENING */}
          {asset.emVulnerabilityCoeff != null && (
            <Section title="EM Hardening & Survivability"
              right={<BadgePill label={hardeningLabel!} tone={hardeningTone as any} />}
            >
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontFamily: FG, fontWeight: 700, color: "var(--muted-foreground)", letterSpacing: "0.08em", textTransform: "uppercase" as const }}>
                    Hardening Level
                  </span>
                  <span style={{ fontSize: 14, fontFamily: FG, fontWeight: 800, color: hardeningColor }}>{hardening}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, backgroundColor: "var(--border)", overflow: "hidden" }}>
                  <div style={{ width: `${hardening}%`, height: "100%", backgroundColor: hardeningColor, borderRadius: 3 }} />
                </div>
                <span style={{ display: "block", marginTop: 8, fontSize: 12, fontFamily: FG, fontWeight: 500, color: hardeningColor }}>
                  {hardening! >= 70 ? "Resistant to RF jamming — minimal EM susceptibility"
                    : hardening! >= 45 ? "Moderately hardened — some susceptibility to jamming"
                    : "High EM susceptibility — recommend EW escort or frequency hopping"}
                </span>
              </div>
              <Row label="Susceptibility Coeff" value={asset.emVulnerabilityCoeff.toFixed(2)} last />
            </Section>
          )}

          {/* 4. COMMUNICATION & DATA LINK */}
          <Section title="Communication & Data Link">
            <Row label="Comm Frequency"  value={asset.communicationFrequency || asset.frequencyBand || "—"} />
            <Row label="Freq Band"       value={asset.frequencyBand} />
            <Row label="Power (payload)" value={asset.power !== "N/A" ? asset.power : "—"} />
            <Row label="Azimuth Coverage" value={asset.azimuthSector || "—"} />
            <Row label="Elevation Band"  value={asset.elevationBand || "—"} />
            {asset.antennaType && <Row label="Antenna Type" value={asset.antennaType} />}
            {asset.supportedFrequencies && <Row label="Supported Freq" value={asset.supportedFrequencies} last />}
            {!asset.antennaType && !asset.supportedFrequencies && <Row label="Link Type" value="Encrypted LOS / SATCOM" last />}
          </Section>

          {/* 5. OPERATIONAL */}
          <Section title="Operational Parameters">
            <Row label="Engagement Mode"  value={asset.engagementMode} />
            <Row label="Response Time"    value={asset.responseTime !== "N/A" ? asset.responseTime : "—"} />
            {asset.engagementModes && <Row label="Mission Modes" value={asset.engagementModes} />}
            <Row label="Coverage Radius"  value={asset.coverageRadius ? `${asset.coverageRadius.toLocaleString()} m` : "—"} last />
          </Section>

        </div>
      </SidePanel>
    );
  }

  /* ────────────────── DEFENDER DRONE ────────────────── */
  return (
    <SidePanel
      title={asset.name}
      subtitle={asset.id}
      statusBadge={{ label: asset.readiness, color: readinessColor(asset.readiness), bgColor: "var(--badge-gray-bg)" }}
      footer={footer}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* 1. IDENTITY */}
        <Section title="Identity" right={<BadgePill label={asset.assetClass || "Defender"} tone="green" />}>
          <Row label="System ID"    value={asset.systemId} />
          <Row label="Class"        value={asset.assetClass || "—"} />
          <Row label="Deployment"   value={asset.deploymentMode} />
          <Row label="Operator"     value={asset.assignedOperator || "—"} />
          <Row label="Readiness"    value={<ColoredValue label={asset.readiness} color={readinessColor(asset.readiness)} />} />
          <Row label="Energy"       value={asset.energy} />
          <Row label="Lock State"   value={<ColoredValue label={asset.lockState} color={asset.lockState === "Locked" ? "var(--chart-red)" : "var(--chart-green)"} />} />
          <Row label="Position"     value={fmtPos(asset.position)} last />
        </Section>

        {/* 2. PERFORMANCE */}
        <Section title="Performance">
          <Row label="Max Speed"    value={asset.maxSpeed || "—"} />
          <Row label="Range"        value={asset.range ? `${asset.range} km` : "—"} />
          <Row label="Altitude"     value={asset.altitudeRange || "—"} />
          <Row label="Response Time" value={asset.responseTime} />
          {asset.endurance && <Row label="Endurance" value={asset.endurance} />}
          {asset.swarmCapable != null && (
            <Row label="Swarm Capable"
              value={<ColoredValue label={asset.swarmCapable ? "Yes" : "No"} color={asset.swarmCapable ? "var(--chart-green)" : "var(--muted-foreground)"} />}
              last
            />
          )}
        </Section>

        {/* 3. ENGAGEMENT */}
        <Section title="Engagement Capability">
          <Row label="Engagement Mode"  value={asset.engagementMode} />
          {asset.engagementModes && <ProsePad text={asset.engagementModes} />}
          <SectionDivider />
          <Row label="Coverage Radius"  value={asset.coverageRadius ? `${asset.coverageRadius.toLocaleString()} m` : "—"} />
          <Row label="Azimuth"          value={asset.azimuthSector || "—"} />
          <Row label="Elevation"        value={asset.elevationBand || "—"} />
          <Row label="Freq Band"        value={asset.frequencyBand} last />
        </Section>

        {/* 4. AI FLAG */}
        {asset.atmosAiFlag && (
          <Section title="AI Intelligence">
            <AIFlagBox flag={asset.atmosAiFlag} />
          </Section>
        )}

      </div>
    </SidePanel>
  );
}
