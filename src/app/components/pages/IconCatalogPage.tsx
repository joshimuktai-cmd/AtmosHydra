/**
 * IconCatalogPage (/2dicons) — 2D tactical symbol catalog.
 *
 * One card per entry in the map's Layers side panel (Geographical · Sensors ·
 * C-UAS · UAS) — every friend/foe variant and line/area style. An Option 1/2/3
 * tab switches the whole sheet between three SEPARATE icon vocabularies — each
 * draws every type its own way (a radar/camera looks different in each):
 *   1 · Silhouette (live-map)  ·  2 · Equipment (hardware)  ·  3 · Illustration (realistic)
 */
import React from "react";
import {
  getLayerIcons, LAYER_GROUPS, ICON_OPTIONS, type IconOption, type LayerIcon,
} from "../map/mapLayerCatalog";
import { NATO } from "../map/MapGlyphs";

const FONT = "'Figtree', system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";
const ACCENT = "#46E0C8";
const ICON_BG = "radial-gradient(120% 130% at 50% 28%, #1a2630 0%, #111a22 55%, #0b1117 100%)";
const SZ = 56;

const LEGEND = [
  { label: "Friendly", c: NATO.friend }, { label: "Hostile", c: NATO.hostile },
  { label: "Report", c: "#06B6D4" }, { label: "Jurisdiction", c: "#F59E0B" }, { label: "Effector", c: "#BF00FF" },
];

export function IconCatalogPage() {
  const [variant, setVariant] = React.useState<IconOption>(1);
  const items = getLayerIcons(variant);
  const active = ICON_OPTIONS.find((o) => o.id === variant)!;

  return (
    <div style={{ minHeight: "100vh", color: "#DFEAEC", fontFamily: FONT,
      background: "linear-gradient(180deg,#141d26,#0d141b 55%,#080b0f)", backgroundAttachment: "fixed" }}>
      {/* hero */}
      <header style={{ position: "relative", padding: "54px 32px 22px", maxWidth: 1320, margin: "0 auto" }}>
        {[["tl", { top: 18, left: 18, borderRight: "none", borderBottom: "none" }], ["tr", { top: 18, right: 18, borderLeft: "none", borderBottom: "none" }]].map(([k, st]) => (
          <span key={k as string} style={{ position: "absolute", width: 30, height: 30, border: "1.5px solid rgba(70,224,200,0.45)", opacity: 0.6, ...(st as React.CSSProperties) }} />
        ))}
        <div style={{ fontSize: 10.5, letterSpacing: "0.34em", color: ACCENT, textTransform: "uppercase", marginBottom: 10 }}>Atmos Hydra · Tactical Symbology</div>
        <h1 style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.05, margin: 0 }}>2D Map Symbol Catalog</h1>
        <p style={{ color: "#8499A0", fontSize: 13.5, maxWidth: 680, marginTop: 10, lineHeight: 1.55 }}>
          Every element in the map's <strong style={{ color: "#cbd5e1" }}>Layers</strong> panel — all {items.length} symbols across Geographical, Sensors, C-UAS and UAS, including each friend/foe variant and line/area style. <strong style={{ color: "#cbd5e1" }}>Colour = NATO affiliation, shape = type.</strong>
        </p>
        <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginTop: 16, fontFamily: MONO }}>
          {LEGEND.map((l) => (
            <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, color: "#8499A0" }}>
              <span style={{ width: 11, height: 11, borderRadius: 3, background: l.c, border: "1px solid rgba(0,0,0,.5)" }} />{l.label}
            </div>
          ))}
        </div>
      </header>

      {/* sticky Option 1/2/3 tab bar */}
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(10,15,20,0.82)", backdropFilter: "blur(10px)", borderTop: "1px solid rgba(120,160,170,0.12)", borderBottom: "1px solid rgba(120,160,170,0.16)" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 32px", display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <div style={{ display: "inline-flex", padding: 4, gap: 4, borderRadius: 12, background: "rgba(15,22,29,0.85)", border: "1px solid rgba(120,160,170,0.2)" }}>
            {ICON_OPTIONS.map((o) => {
              const on = o.id === variant;
              return (
                <button key={o.id} onClick={() => setVariant(o.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", border: "none", cursor: "pointer",
                    borderRadius: 9, fontFamily: FONT, fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em",
                    background: on ? ACCENT : "transparent", color: on ? "#06231f" : "#9FB2B8",
                    boxShadow: on ? "0 2px 10px rgba(70,224,200,0.28)" : "none", transition: "all .15s ease",
                  }}>
                  <span style={{ fontFamily: MONO, fontSize: 11, opacity: on ? 0.8 : 0.55 }}>{String(o.id).padStart(2, "0")}</span>
                  {o.label}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 12.5, color: "#8499A0", lineHeight: 1.5, maxWidth: 620 }}>
            <strong style={{ color: "#cbd5e1" }}>Option {active.id} · {active.label}.</strong> {active.blurb}
          </div>
        </div>
      </div>

      {/* grid */}
      <main style={{ maxWidth: 1320, margin: "0 auto", padding: "26px 32px 90px" }}>
        {LAYER_GROUPS.map((gp) => {
          const groupItems = items.filter((d) => d.group === gp);
          return (
            <section key={gp}>
              <div style={{ fontSize: 11, letterSpacing: "0.28em", textTransform: "uppercase", color: ACCENT, margin: "34px 0 16px", display: "flex", alignItems: "center", gap: 12 }}>
                {gp}<span style={{ fontFamily: MONO, fontSize: 10, color: "#5F7178", opacity: 0.8 }}>{groupItems.length}</span>
                <span style={{ flex: 1, height: 1, background: "rgba(120,160,170,0.18)" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 18 }}>
                {groupItems.map((def: LayerIcon, i) => (
                  <div key={`${variant}-${gp}-${i}`} style={{ border: "1px solid rgba(120,160,170,0.18)", borderRadius: 14, background: "rgba(15,22,29,0.55)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "14px 15px 10px" }}>
                      <div style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: "#5F7178", marginBottom: 5 }}>{gp}</div>
                      <div style={{ fontSize: 14.5, fontWeight: 600, letterSpacing: "-0.01em" }}>{def.label}</div>
                      <div style={{ fontSize: 11, color: "#8499A0", lineHeight: 1.5, marginTop: 5, minHeight: 30 }}>{def.desc}</div>
                    </div>
                    <div style={{ position: "relative", height: 150, margin: "4px 12px 16px", border: "1px solid rgba(120,160,170,0.18)", borderRadius: 10, overflow: "hidden", background: ICON_BG, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {def.render(SZ)}
                      <span style={{ position: "absolute", bottom: 7, right: 9, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "#5F7178", opacity: 0.8, fontFamily: MONO }}>{active.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

export default IconCatalogPage;
