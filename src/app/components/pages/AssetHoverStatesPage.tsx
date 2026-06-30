/**
 * AssetHoverStatesPage (/asset-hovers) — catalog of every on-map asset's HOVER
 * state: the glyph + the dark hover tooltip (ID + 1-2 info lines) that appears
 * when an operator hovers the marker. Covers the full Layers side-panel list
 * (Geographical · Sensors · C-UAS · UAS) via the shared mapLayerCatalog.
 */
import React from "react";
import { AssetTip } from "../map/EdgeAtmosLayers";
import { LAYER_ICONS, LAYER_GROUPS, type LayerIcon } from "../map/mapLayerCatalog";

const FONT = "'Figtree', system-ui, sans-serif";
const ACCENT = "#46E0C8";
const ICON_BG = "radial-gradient(120% 130% at 50% 28%, #1a2630 0%, #111a22 55%, #0b1117 100%)";

export function AssetHoverStatesPage() {
  return (
    <div style={{ minHeight: "100vh", color: "#DFEAEC", fontFamily: FONT,
      background: "linear-gradient(180deg,#141d26,#0d141b 55%,#080b0f)", backgroundAttachment: "fixed" }}>
      <header style={{ padding: "48px 32px 20px", maxWidth: 1320, margin: "0 auto" }}>
        <div style={{ fontSize: 10.5, letterSpacing: "0.34em", color: ACCENT, textTransform: "uppercase", marginBottom: 10 }}>Atmos Hydra · Map Interaction</div>
        <h1 style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>Asset Hover States</h1>
        <p style={{ color: "#8499A0", fontSize: 13.5, maxWidth: 660, marginTop: 10, lineHeight: 1.55 }}>
          On hover, every element in the map's <strong style={{ color: "#cbd5e1" }}>Layers</strong> panel surfaces a dark tooltip with its <strong style={{ color: "#cbd5e1" }}>ID and 1–2 lines of info</strong>; clicking opens the relevant side panel. All {LAYER_ICONS.length} symbols across Geographical, Sensors, C-UAS and UAS.
        </p>
      </header>

      <main style={{ maxWidth: 1320, margin: "0 auto", padding: "12px 32px 90px" }}>
        {LAYER_GROUPS.map((gp) => {
          const items = LAYER_ICONS.filter((h) => h.group === gp);
          return (
            <section key={gp}>
              <div style={{ fontSize: 11, letterSpacing: "0.28em", textTransform: "uppercase", color: ACCENT, margin: "30px 0 16px", display: "flex", alignItems: "center", gap: 12 }}>
                {gp}<span style={{ fontSize: 10, color: "#5F7178", opacity: 0.8 }}>{items.length}</span>
                <span style={{ flex: 1, height: 1, background: "rgba(120,160,170,0.18)" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
                {items.map((h: LayerIcon, i) => (
                  <div key={`${gp}-${i}`} style={{ border: "1px solid rgba(120,160,170,0.18)", borderRadius: 14, background: "rgba(15,22,29,0.55)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "14px 15px 8px" }}>
                      <div style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: "#5F7178" }}>{gp}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{h.label}</div>
                    </div>
                    {/* stage with glyph + its hover tooltip shown */}
                    <div style={{ position: "relative", height: 200, margin: "4px 12px 16px", border: "1px solid rgba(120,160,170,0.18)", borderRadius: 10, background: ICON_BG, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 36 }}>
                      <div style={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
                        {h.render(40)}
                        <AssetTip title={h.tip.title} lines={h.tip.lines} accent={h.tip.accent} />
                      </div>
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

export default AssetHoverStatesPage;
