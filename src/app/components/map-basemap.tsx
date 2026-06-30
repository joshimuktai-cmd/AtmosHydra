/**
 * Atmos Hydra -- Map Basemap System
 *
 * Three styles: Road (Light SVG), Satellite (zoomed-out aerial), Hybrid (aerial + road overlay)
 * Single zoomed-out aerial image for the Punjab / Jalandhar theatre context.
 * All typography uses Figtree via CSS variables. Spacing on 4px grid.
 */
const satelliteImg = "";

export type BasemapStyle = "Road" | "Satellite" | "Hybrid";
export type BasemapZoom = "ZoomNear" | "ZoomMid" | "ZoomFar";
export type DimLevel = "Off" | "Low" | "Med";

function getDimOpacity(dim: DimLevel) {
  if (dim === "Off") return 0;
  if (dim === "Low") return 0.06;
  return 0.14;
}

// ===============================================
//  SVG ROAD MAP (Light style)
// ===============================================
function RoadMapSVG({ zoom }: { zoom: BasemapZoom }) {
  const gridSize = zoom === "ZoomNear" ? 40 : zoom === "ZoomMid" ? 80 : 140;
  const roadW = zoom === "ZoomNear" ? 3 : zoom === "ZoomMid" ? 2 : 1.5;
  const secRoadW = zoom === "ZoomNear" ? 1.5 : 1;
  const labelSize = zoom === "ZoomNear" ? 9 : zoom === "ZoomMid" ? 8 : 7;
  const showBuildings = zoom === "ZoomNear";
  const showLabels = zoom !== "ZoomFar";

  return (
    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      {/* Background - off-white terrain */}
      <rect width="100%" height="100%" fill="#f0ede6" />

      {/* Terrain patches (green/tan for farmland) */}
      <rect x="0" y="0" width="35%" height="40%" fill="#e4ead6" rx="2" />
      <rect x="60%" y="55%" width="40%" height="45%" fill="#dfe6cc" rx="2" />
      <rect x="25%" y="60%" width="20%" height="25%" fill="#d8e0c4" rx="2" />
      <rect x="0" y="70%" width="15%" height="30%" fill="#e4ead6" rx="2" />
      <rect x="80%" y="0" width="20%" height="30%" fill="#dce3c8" rx="2" />

      {/* Water feature (canal) */}
      <path d="M0,45% Q25%,42% 50%,48% T100%,44%" fill="none" stroke="#b8d4e3" strokeWidth="4" opacity="0.6" />
      <path d="M0,45% Q25%,42% 50%,48% T100%,44%" fill="none" stroke="#9fc5d8" strokeWidth="1.5" opacity="0.4" />

      {/* Block grid pattern */}
      <defs>
        <pattern id="roadGrid" width={gridSize} height={gridSize} patternUnits="userSpaceOnUse">
          <rect width={gridSize} height={gridSize} fill="none" />
          <line x1="0" y1="0" x2={gridSize} y2="0" stroke="#d4d0c8" strokeWidth="0.3" />
          <line x1="0" y1="0" x2="0" y2={gridSize} stroke="#d4d0c8" strokeWidth="0.3" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#roadGrid)" opacity="0.5" />

      {/* Major roads - NH / State highways */}
      <line x1="0" y1="35%" x2="100%" y2="35%" stroke="#ffffff" strokeWidth={roadW * 2.5} />
      <line x1="0" y1="35%" x2="100%" y2="35%" stroke="#fbbf24" strokeWidth={roadW} opacity="0.25" />
      <line x1="0" y1="35%" x2="100%" y2="35%" stroke="#d4d0c8" strokeWidth={roadW * 2.5 + 1} opacity="0.2" />

      <line x1="45%" y1="0" x2="45%" y2="100%" stroke="#ffffff" strokeWidth={roadW * 2.5} />
      <line x1="45%" y1="0" x2="45%" y2="100%" stroke="#fbbf24" strokeWidth={roadW} opacity="0.2" />

      {/* Major cross road */}
      <line x1="0" y1="65%" x2="100%" y2="65%" stroke="#ffffff" strokeWidth={roadW * 2} />
      <line x1="72%" y1="0" x2="72%" y2="100%" stroke="#ffffff" strokeWidth={roadW * 2} />

      {/* Secondary roads */}
      <line x1="20%" y1="0" x2="20%" y2="100%" stroke="#ffffff" strokeWidth={roadW * 1.5} />
      <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#ffffff" strokeWidth={roadW * 1.5} />
      <line x1="0" y1="80%" x2="100%" y2="80%" stroke="#ffffff" strokeWidth={secRoadW * 1.5} />
      <line x1="58%" y1="0" x2="58%" y2="100%" stroke="#ffffff" strokeWidth={secRoadW * 1.5} />
      <line x1="85%" y1="0" x2="85%" y2="100%" stroke="#ffffff" strokeWidth={secRoadW * 1.5} />

      {/* Tertiary / local roads */}
      <line x1="10%" y1="0" x2="10%" y2="100%" stroke="#ffffff" strokeWidth={secRoadW} opacity="0.7" />
      <line x1="32%" y1="0" x2="32%" y2="100%" stroke="#ffffff" strokeWidth={secRoadW} opacity="0.7" />
      <line x1="0" y1="20%" x2="100%" y2="20%" stroke="#ffffff" strokeWidth={secRoadW} opacity="0.7" />
      <line x1="0" y1="90%" x2="100%" y2="90%" stroke="#ffffff" strokeWidth={secRoadW} opacity="0.6" />

      {/* Diagonal road (bypass) */}
      <line x1="5%" y1="10%" x2="55%" y2="90%" stroke="#ffffff" strokeWidth={roadW * 1.5} />

      {/* Railway line */}
      <line x1="0" y1="28%" x2="100%" y2="32%" stroke="#94a3b8" strokeWidth="1" strokeDasharray="6 3" opacity="0.5" />

      {/* Building blocks (near zoom only) */}
      {showBuildings && (
        <g opacity="0.25">
          <rect x="46%" y="36%" width="3%" height="4%" fill="#c4b9a4" rx="1" />
          <rect x="46%" y="41%" width="5%" height="3%" fill="#c4b9a4" rx="1" />
          <rect x="52%" y="36%" width="4%" height="5%" fill="#bfb49e" rx="1" />
          <rect x="21%" y="36%" width="3%" height="6%" fill="#c4b9a4" rx="1" />
          <rect x="25%" y="36%" width="4%" height="4%" fill="#bfb49e" rx="1" />
          <rect x="46%" y="51%" width="6%" height="5%" fill="#c4b9a4" rx="1" />
          <rect x="46%" y="57%" width="4%" height="3%" fill="#bfb49e" rx="1" />
          <rect x="73%" y="36%" width="4%" height="5%" fill="#c4b9a4" rx="1" />
          <rect x="73%" y="42%" width="3%" height="4%" fill="#bfb49e" rx="1" />
          <rect x="21%" y="51%" width="5%" height="4%" fill="#c4b9a4" rx="1" />
          <rect x="59%" y="66%" width="5%" height="4%" fill="#bfb49e" rx="1" />
        </g>
      )}

      {/* Labels */}
      {showLabels && (
        <g fontFamily="'Figtree', sans-serif" fontWeight="500">
          <text x="46%" y="33.5%" fontSize={labelSize + 1} fill="#64748b" opacity="0.7">Jalandhar</text>
          <text x="20%" y="48%" fontSize={labelSize} fill="#64748b" opacity="0.55">Nakodar Rd</text>
          <text x="60%" y="33.5%" fontSize={labelSize} fill="#94a3b8" opacity="0.5">NH-44</text>
          <text x="43.5%" y="18%" fontSize={labelSize} fill="#94a3b8" opacity="0.5" transform="rotate(-90, 43.5%, 18%)">GT Road</text>
          <text x="73%" y="63%" fontSize={labelSize} fill="#64748b" opacity="0.45">Kartarpur</text>
          <text x="8%" y="63%" fontSize={labelSize} fill="#64748b" opacity="0.45">Phagwara</text>
          <text x="52%" y="80%" fontSize={labelSize} fill="#94a3b8" opacity="0.4">Beas River Canal</text>
          {zoom === "ZoomNear" && (
            <g>
              <text x="47%" y="44%" fontSize="7" fill="#94a3b8" opacity="0.45">Model Town</text>
              <text x="30%" y="37.5%" fontSize="7" fill="#94a3b8" opacity="0.45">Civil Lines</text>
              <text x="60%" y="54%" fontSize="7" fill="#94a3b8" opacity="0.4">Cantt Area</text>
            </g>
          )}
        </g>
      )}

      {/* Roundabouts */}
      <circle cx="45%" cy="35%" r="3" fill="#ffffff" stroke="#d4d0c8" strokeWidth="1" />
      <circle cx="45%" cy="65%" r="2.5" fill="#ffffff" stroke="#d4d0c8" strokeWidth="0.8" />
      <circle cx="72%" cy="35%" r="2.5" fill="#ffffff" stroke="#d4d0c8" strokeWidth="0.8" />
    </svg>
  );
}

// ===============================================
//  SATELLITE BASEMAP (zoomed-out aerial view)
// ===============================================
function SatelliteMap() {
  return (
    <div className="absolute inset-0">
      <img
        src={satelliteImg}
        alt="Satellite basemap - Jalandhar theatre aerial view"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: "saturate(1.08) contrast(1.04)" }}
      />
      {/* Slight dark overlay for tonal consistency */}
      <div className="absolute inset-0" style={{ background: "rgba(16, 24, 40, 0.06)" }} />
    </div>
  );
}

// ===============================================
//  HYBRID BASEMAP (satellite + road overlay)
// ===============================================
function HybridMap({ zoom }: { zoom: BasemapZoom }) {
  const roadW = zoom === "ZoomNear" ? 2 : zoom === "ZoomMid" ? 1.5 : 1;
  const labelSize = zoom === "ZoomNear" ? 9 : zoom === "ZoomMid" ? 8 : 7;

  return (
    <div className="absolute inset-0">
      <img
        src={satelliteImg}
        alt="Hybrid basemap - Jalandhar theatre aerial view"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: "saturate(1.04) contrast(1.02)" }}
      />
      <div className="absolute inset-0" style={{ background: "rgba(16, 24, 40, 0.10)" }} />

      {/* Semi-transparent road overlay */}
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        {/* Major roads */}
        <line x1="0" y1="35%" x2="100%" y2="35%" stroke="rgba(255,255,255,0.45)" strokeWidth={roadW * 2.5} />
        <line x1="45%" y1="0" x2="45%" y2="100%" stroke="rgba(255,255,255,0.45)" strokeWidth={roadW * 2.5} />
        <line x1="0" y1="65%" x2="100%" y2="65%" stroke="rgba(255,255,255,0.35)" strokeWidth={roadW * 2} />
        <line x1="72%" y1="0" x2="72%" y2="100%" stroke="rgba(255,255,255,0.35)" strokeWidth={roadW * 2} />

        {/* Secondary */}
        <line x1="20%" y1="0" x2="20%" y2="100%" stroke="rgba(255,255,255,0.25)" strokeWidth={roadW * 1.5} />
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(255,255,255,0.25)" strokeWidth={roadW * 1.5} />
        <line x1="58%" y1="0" x2="58%" y2="100%" stroke="rgba(255,255,255,0.2)" strokeWidth={roadW} />
        <line x1="85%" y1="0" x2="85%" y2="100%" stroke="rgba(255,255,255,0.2)" strokeWidth={roadW} />

        {/* Bypass */}
        <line x1="5%" y1="10%" x2="55%" y2="90%" stroke="rgba(255,255,255,0.25)" strokeWidth={roadW * 1.5} />

        {/* Labels */}
        <g fontFamily="'Figtree', sans-serif" fontWeight="600">
          <text x="46%" y="33%" fontSize={labelSize + 1} fill="rgba(255,255,255,0.85)" stroke="rgba(0,0,0,0.3)" strokeWidth="0.3">Jalandhar</text>
          <text x="60%" y="33.5%" fontSize={labelSize} fill="rgba(255,255,255,0.6)">NH-44</text>
          <text x="73%" y="63%" fontSize={labelSize} fill="rgba(255,255,255,0.5)">Kartarpur</text>
          <text x="8%" y="63%" fontSize={labelSize} fill="rgba(255,255,255,0.5)">Phagwara</text>
        </g>

        {/* Roundabouts */}
        <circle cx="45%" cy="35%" r="3" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
        <circle cx="45%" cy="65%" r="2" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
      </svg>
    </div>
  );
}

// ===============================================
//  MAIN BASEMAP COMPONENT
// ===============================================
export function MapBasemap({
  style,
  zoom,
  dim = "Low",
  className = "",
}: {
  style: BasemapStyle;
  zoom: BasemapZoom;
  dim?: DimLevel;
  className?: string;
}) {
  return (
    <div
      className={`absolute inset-0 ${className}`}
      style={{ transition: "opacity 200ms ease" }}
    >
      {style === "Road" && <RoadMapSVG zoom={zoom} />}
      {style === "Satellite" && <SatelliteMap />}
      {style === "Hybrid" && <HybridMap zoom={zoom} />}

      {/* Dim overlay for marker readability */}
      {dim !== "Off" && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: style === "Satellite" || style === "Hybrid"
              ? `rgba(0, 0, 0, ${getDimOpacity(dim) * 1.5})`
              : `rgba(255, 255, 255, ${getDimOpacity(dim)})`,
            transition: "background 200ms ease",
          }}
        />
      )}
    </div>
  );
}

// ===============================================
//  BASEMAP SELECTOR CONTROL (for HUD toolbar)
// ===============================================
export function BasemapSelector({
  value,
  onChange,
}: {
  value: BasemapStyle;
  onChange: (style: BasemapStyle) => void;
}) {
  const styles: BasemapStyle[] = ["Road", "Satellite", "Hybrid"];

  return (
    <div
      className="flex items-center bg-secondary/60"
      style={{
        gap: "var(--space-1)",
        padding: "var(--space-1)",
        borderRadius: "var(--radius)",
      }}
    >
      {styles.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className="transition-colors"
          style={{
            padding: "var(--space-1) var(--space-2)",
            borderRadius: "calc(var(--radius) - 2px)",
            fontSize: "var(--text-2xs)",
            fontWeight: 600,
            fontFamily: "'Figtree', sans-serif",
            backgroundColor: value === s ? "var(--foreground)" : "transparent",
            color: value === s ? "var(--background)" : "var(--muted-foreground)",
          }}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export function DimSelector({
  value,
  onChange,
}: {
  value: DimLevel;
  onChange: (level: DimLevel) => void;
}) {
  const levels: DimLevel[] = ["Off", "Low", "Med"];

  return (
    <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
      <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif" }}>Dim:</span>
      {levels.map((l) => (
        <button
          key={l}
          onClick={() => onChange(l)}
          className="transition-colors"
          style={{
            padding: "4px var(--space-1)",
            borderRadius: "calc(var(--radius) - 2px)",
            fontSize: "var(--text-2xs)",
            fontWeight: 500,
            fontFamily: "'Figtree', sans-serif",
            backgroundColor: value === l ? "var(--foreground)" : "transparent",
            color: value === l ? "var(--background)" : "var(--muted-foreground)",
          }}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
