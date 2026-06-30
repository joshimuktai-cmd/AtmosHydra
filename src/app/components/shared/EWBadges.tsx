/**
 * EWBadges — shared EW wave / frequency-band / subsystem pill components.
 * Single source of truth for all EW-related badge visuals across the app.
 */
import React from "react";

const FG = "'Figtree', sans-serif";

/* ── Color utilities ──────────────────────────────────────────────── */

export function hexAlpha(hex: string, alphaPercent: number): string {
  const a = Math.round((alphaPercent / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${a}`;
}

const G = "#00E676";
const GNSS_BLUE = "#1a8cff";
const DEW_CYAN = "#00ffcc";
const KINETIC_ORANGE = "#FF6B35";

export function waveColor(wave?: string): string {
  if (!wave) return G;
  const w = wave.toUpperCase();
  if (w.includes("GNSS")) return GNSS_BLUE;
  if (
    w.includes("LASER") ||
    w.includes("DEW") ||
    w.includes("HEL") ||
    w.includes("HPM")
  )
    return DEW_CYAN;
  if (
    w.includes("KINETIC") ||
    w.includes("CRAM") ||
    w.includes("NET")
  )
    return KINETIC_ORANGE;
  if (w.includes("C2_DENIAL")) return "#E74C3C";
  if (w.includes("VIDEO_DENIAL")) return "#CC1AFF";
  return G;
}

export function freqBandColor(band: string): string {
  const b = band.toLowerCase();
  if (b.includes("433") || b.includes("868")) return "#9B59B6";
  if (b.includes("900") || b.includes("915")) return "#3498DB";
  if (b.includes("2.4")) return "#2ECC71";
  if (b.includes("5.8") || b.includes("5.2")) return "#E67E22";
  if (
    b.includes("gnss") ||
    b.includes("gps") ||
    b.includes("l1") ||
    b.includes("l2")
  )
    return "#F1C40F";
  if (b.includes("c-band") || b.includes("x-band")) return "#E74C3C";
  if (
    b.includes("nm") ||
    b.includes("laser") ||
    b.includes("ir") ||
    b.includes("1064") ||
    b.includes("directed")
  )
    return DEW_CYAN;
  if (b.includes("multi")) return "#9B59B6";
  if (b.includes("unknown")) return "#6B7280";
  return "#95A5A6";
}

export function subsystemColor(sub: string): string {
  const s = sub.toLowerCase();
  if (s.includes("c2")) return "#E74C3C";
  if (s.includes("gnss")) return "#F1C40F";
  if (s.includes("video")) return "#CC1AFF";
  if (s.includes("airframe")) return "#FF6B35";
  if (s.includes("ism")) return "#3498DB";
  if (s.includes("rf")) return "#2ECC71";
  if (s.includes("optics")) return "#00ffcc";
  if (s.includes("electron")) return "#9B59B6";
  return "#95A5A6";
}

/* ── Inline pills (table-safe, compact) ───────────────────────────── */

/** Single wave-type pill — colored border + dot + label. */
export function EWWavePill({ wave }: { wave: string }) {
  const c = waveColor(wave);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "4px 8px",
        borderRadius: 4,
        backgroundColor: hexAlpha(c, 14),
        border: `1px solid ${hexAlpha(c, 70)}`,
        fontSize: 12,
        fontFamily: FG,
        fontWeight: 700,
        color: c,
        whiteSpace: "nowrap" as const,
        letterSpacing: "0.02em",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          backgroundColor: c,
          boxShadow: `0 0 4px ${c}99`,
          flexShrink: 0,
        }}
      />
      {wave}
    </span>
  );
}

/** Single frequency-band pill. */
export function EWFreqPill({ band }: { band: string }) {
  const c = freqBandColor(band);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "4px 8px",
        borderRadius: 3,
        backgroundColor: hexAlpha(c, 15),
        border: `1px solid ${c}`,
        fontSize: 8,
        fontFamily: FG,
        fontWeight: 600,
        color: c,
        whiteSpace: "nowrap" as const,
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          backgroundColor: c,
          flexShrink: 0,
        }}
      />
      {band}
    </span>
  );
}

/** Single subsystem pill. */
export function EWSubsystemPill({ sub }: { sub: string }) {
  const c = subsystemColor(sub);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 8px",
        borderRadius: 4,
        backgroundColor: hexAlpha(c, 18),
        border: `1px solid ${c}`,
        fontSize: 12,
        fontFamily: FG,
        fontWeight: 700,
        color: c,
        whiteSpace: "nowrap" as const,
      }}
    >
      {sub}
    </span>
  );
}

/* ── Table-cell versions (compact, max 2 + overflow) ──────────────── */

/** Up to 2 freq pills then "+N more" — for table cells. */
export function EWFreqBandsMini({ bands }: { bands?: string[] }) {
  if (!bands || bands.length === 0)
    return (
      <span style={{ color: "var(--muted-foreground)", fontSize: 12 }}>—</span>
    );
  const visible = bands.slice(0, 2);
  const overflow = bands.length - visible.length;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        flexWrap: "nowrap" as const,
      }}
    >
      {visible.map((b) => (
        <EWFreqPill key={b} band={b} />
      ))}
      {overflow > 0 && (
        <span
          style={{
            fontSize: 8,
            fontFamily: FG,
            fontWeight: 600,
            color: "var(--muted-foreground)",
          }}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}

/* ── Drawer section blocks ─────────────────────────────────────────── */

/** Labeled block of frequency-band pills — used inside drawer sections. */
export function EWFreqBandPills({ bands }: { bands: string[] }) {
  return (
    <div
      style={{
        padding: "12px 16px",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontFamily: FG,
          fontWeight: 700,
          color: "var(--muted-foreground)",
          letterSpacing: "0.08em",
          textTransform: "uppercase" as const,
          marginBottom: 8,
        }}
      >
        Frequency Bands
      </div>
      <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8 }}>
        {bands.map((band) => (
          <EWFreqPill key={band} band={band} />
        ))}
      </div>
    </div>
  );
}

/** Labeled block of subsystem pills — used inside drawer sections. */
export function EWSubsystemPills({ subsystems }: { subsystems: string[] }) {
  return (
    <div style={{ padding: "12px 16px" }}>
      <div
        style={{
          fontSize: 12,
          fontFamily: FG,
          fontWeight: 700,
          color: "var(--muted-foreground)",
          letterSpacing: "0.08em",
          textTransform: "uppercase" as const,
          marginBottom: 8,
        }}
      >
        Target Subsystems
      </div>
      <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8 }}>
        {subsystems.map((sub) => (
          <EWSubsystemPill key={sub} sub={sub} />
        ))}
      </div>
    </div>
  );
}

/** Wave identity header block (dot + name + geometry/behavior subtitle). */
export function EWWaveHeader({
  wave,
  geometry,
  behavior,
}: {
  wave?: string;
  geometry?: string;
  behavior?: string;
}) {
  const c = waveColor(wave);
  return (
    <div
      style={{
        padding: "12px 16px 12px",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: geometry || behavior ? 4 : 0,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: c,
            boxShadow: `0 0 6px ${c}88`,
            flexShrink: 0,
            display: "inline-block",
          }}
        />
        <span
          style={{
            fontSize: 14,
            fontFamily: FG,
            fontWeight: 700,
            color: "var(--foreground)",
            letterSpacing: "0.04em",
          }}
        >
          {wave || "UNKNOWN"}
        </span>
      </div>
      {(geometry || behavior) && (
        <div
          style={{
            fontSize: 12,
            fontFamily: FG,
            color: "var(--muted-foreground)",
            marginLeft: 20,
            fontWeight: 500,
          }}
        >
          {[geometry, behavior].filter(Boolean).join(" · ")}
        </div>
      )}
    </div>
  );
}
