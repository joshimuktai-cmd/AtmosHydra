/* =====================================================================
   MapPicker — a lightweight satellite map-picker modal.

   Used by the VP / VA creation flows (friend + foe) so an operator can
   drop a pin (Point) or trace a multi-vertex boundary (Area / polygon)
   directly on the map instead of typing coordinates. Coordinates stay
   available as the secondary, exact-entry path in the form itself.

   Self-contained: ArcGIS World Imagery tiles + Web-Mercator math, with
   drag-to-pan, zoom, and click-to-drop. No map library dependency.
   ===================================================================== */
import React, { useRef, useState } from "react";
import { MapPin, Plus, Minus, Undo2, Trash2, X, Check } from "lucide-react";

const FG = "'Figtree', sans-serif";
const TILE = 256;
const AO = { lat: 32.2, lng: 75.0 }; // pilot area-of-operations fallback
const ACCENT = "#7839EE";

export type LatLng = { lat: number; lng: number };

/* Web-Mercator projection at a given zoom (pixels in the world plane). */
function project(lat: number, lng: number, z: number) {
  const world = TILE * 2 ** z;
  const x = ((lng + 180) / 360) * world;
  const s = Math.min(Math.max(Math.sin((lat * Math.PI) / 180), -0.9999), 0.9999);
  const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * world;
  return { x, y };
}
function unproject(x: number, y: number, z: number): LatLng {
  const world = TILE * 2 ** z;
  const lng = (x / world) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / world;
  const lat = (180 / Math.PI) * Math.atan(Math.sinh(n));
  return { lat, lng };
}
const fix = (n: number) => Math.round(n * 1e5) / 1e5;

export function MapPicker({
  mode, title, center, initial, onConfirm, onClose,
}: {
  mode: "point" | "area";
  title?: string;
  center?: LatLng;
  initial?: LatLng[];
  onConfirm: (points: LatLng[]) => void;
  onClose: () => void;
}) {
  const MAP_W = 560, MAP_H = 380;
  const startCenter: LatLng =
    center && Number.isFinite(center.lat) && (center.lat !== 0 || center.lng !== 0) ? center
    : initial && initial[0] ? initial[0] : AO;

  const [ctr, setCtr] = useState<LatLng>(startCenter);
  const [z, setZ] = useState(12);
  const [pts, setPts] = useState<LatLng[]>(initial ?? []);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);

  const cw = project(ctr.lat, ctr.lng, z);
  const tl = { x: cw.x - MAP_W / 2, y: cw.y - MAP_H / 2 };
  const maxTile = 2 ** z;

  const tiles: { tx: number; ty: number; sx: number; sy: number }[] = [];
  const x0 = Math.floor(tl.x / TILE), x1 = Math.floor((tl.x + MAP_W) / TILE);
  const y0 = Math.floor(tl.y / TILE), y1 = Math.floor((tl.y + MAP_H) / TILE);
  for (let tx = x0; tx <= x1; tx++)
    for (let ty = y0; ty <= y1; ty++) {
      if (tx < 0 || ty < 0 || tx >= maxTile || ty >= maxTile) continue;
      tiles.push({ tx, ty, sx: tx * TILE - tl.x, sy: ty * TILE - tl.y });
    }

  const toScreen = (p: LatLng) => { const w = project(p.lat, p.lng, z); return { x: w.x - tl.x, y: w.y - tl.y }; };

  const onDown = (e: React.MouseEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, cx: cw.x, cy: cw.y, moved: false };
  };
  const onMove = (e: React.MouseEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.current.moved = true;
    setCtr(unproject(drag.current.cx - dx, drag.current.cy - dy, z));
  };
  const endDrag = (e: React.MouseEvent) => {
    const dr = drag.current; drag.current = null;
    if (!dr) return;
    if (dr.moved) return;                         // a pan, not a drop
    const rect = ref.current!.getBoundingClientRect();
    const px = e.clientX - rect.left, py = e.clientY - rect.top;
    const p = unproject(tl.x + px, tl.y + py, z);
    const pt = { lat: fix(p.lat), lng: fix(p.lng) };
    setPts((arr) => (mode === "point" ? [pt] : [...arr, pt]));
  };

  const enough = mode === "point" ? pts.length >= 1 : pts.length >= 3;
  const poly = pts.map(toScreen);
  const polyStr = poly.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 90,
        backgroundColor: "rgba(15,23,42,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          width: MAP_W + 32, maxWidth: "96vw",
          backgroundColor: "#FFFFFF", borderRadius: 14,
          boxShadow: "0 24px 60px rgba(0,0,0,0.32)",
          overflow: "hidden", display: "flex", flexDirection: "column",
        }}>
        {/* Header */}
        <div style={{ padding: "16px 16px", borderBottom: "1px solid #EAECF0", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#101828" }}>
              {title ?? (mode === "point" ? "Drop a pin on the map" : "Trace the area on the map")}
            </div>
            <div style={{ fontSize: 12.5, color: "#667085", marginTop: 2 }}>
              {mode === "point"
                ? "Click to place the point. Drag to pan, use +/- to zoom."
                : "Click to add each corner (3+). Drag to pan, use +/- to zoom."}
            </div>
          </div>
          <button onClick={onClose} aria-label="Close"
            style={{ width: 28, height: 28, border: "none", background: "transparent", color: "#667085", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <X size={18} />
          </button>
        </div>

        {/* Map */}
        <div style={{ padding: 16 }}>
          <div
            ref={ref}
            onMouseDown={onDown}
            onMouseMove={onMove}
            onMouseUp={endDrag}
            onMouseLeave={() => { drag.current = null; }}
            style={{
              position: "relative", width: MAP_W, height: MAP_H, maxWidth: "100%",
              borderRadius: 10, overflow: "hidden", border: "1px solid #D0D5DD",
              cursor: "crosshair", userSelect: "none", backgroundColor: "#0b1726",
            }}>
            {/* tiles */}
            {tiles.map((t) => (
              <img key={`${t.tx}-${t.ty}`} alt=""
                src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${t.ty}/${t.tx}`}
                draggable={false}
                style={{ position: "absolute", left: t.sx, top: t.sy, width: TILE, height: TILE, pointerEvents: "none" }} />
            ))}

            {/* area polygon */}
            {mode === "area" && pts.length >= 2 && (
              <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                <polygon points={polyStr} fill={`${ACCENT}33`} stroke={ACCENT} strokeWidth={2} />
                {poly.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r={4} fill="#FFFFFF" stroke={ACCENT} strokeWidth={2} />
                ))}
              </svg>
            )}

            {/* point pin(s) — area mode with <2 pts also shows dots */}
            {(mode === "point" ? pts : pts.length < 2 ? pts : []).map((p, i) => {
              const s = toScreen(p);
              return (
                <div key={i} style={{ position: "absolute", left: s.x, top: s.y, transform: "translate(-50%,-100%)", pointerEvents: "none", color: ACCENT, filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.4))" }}>
                  <MapPin size={26} fill={ACCENT} stroke="#FFFFFF" strokeWidth={1.5} />
                </div>
              );
            })}

            {/* zoom controls */}
            <div style={{ position: "absolute", right: 10, top: 10, display: "flex", flexDirection: "column", gap: 6 }}>
              {[{ Icon: Plus, fn: () => setZ((v) => Math.min(17, v + 1)) },
                { Icon: Minus, fn: () => setZ((v) => Math.max(7, v - 1)) }].map(({ Icon, fn }, i) => (
                <button key={i} onClick={fn}
                  style={{ width: 30, height: 30, borderRadius: 8, border: "1px solid #D0D5DD", background: "#FFFFFF", color: "#344054", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 2px rgba(16,24,40,0.1)" }}>
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>

          {/* readout + edit controls */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
            <div style={{ flex: 1, minWidth: 0, fontSize: 12.5, color: "#475467" }}>
              {pts.length === 0 ? (
                <span style={{ color: "#98A2B3" }}>No {mode === "point" ? "point placed" : "vertices yet"}.</span>
              ) : mode === "point" ? (
                <span><strong style={{ color: "#101828" }}>Point:</strong> {pts[0].lat.toFixed(4)}, {pts[0].lng.toFixed(4)}</span>
              ) : (
                <span><strong style={{ color: "#101828" }}>{pts.length} vertices</strong>{pts.length < 3 ? " · add at least 3" : ""}</span>
              )}
            </div>
            {pts.length > 0 && mode === "area" && (
              <button onClick={() => setPts((a) => a.slice(0, -1))} style={ctlBtn}>
                <Undo2 size={13} /> Undo
              </button>
            )}
            {pts.length > 0 && (
              <button onClick={() => setPts([])} style={ctlBtn}>
                <Trash2 size={13} /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: 16, borderTop: "1px solid #EAECF0", display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ ...footBtn, border: "1px solid #D0D5DD", background: "#FFFFFF", color: "#344054" }}>
            Cancel
          </button>
          <button onClick={() => enough && onConfirm(pts)} disabled={!enough}
            style={{ ...footBtn, border: `1px solid ${ACCENT}`, background: ACCENT, color: "#FFFFFF", opacity: enough ? 1 : 0.5, cursor: enough ? "pointer" : "not-allowed" }}>
            <Check size={14} /> Use {mode === "point" ? "point" : "area"}
          </button>
        </div>
      </div>
    </div>
  );
}

const ctlBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "6px 10px", borderRadius: 8, border: "1px solid #D0D5DD",
  background: "#FFFFFF", color: "#344054", fontFamily: FG, fontSize: 12, fontWeight: 600, cursor: "pointer",
};
const footBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  padding: "9px 16px", borderRadius: 8,
  fontFamily: FG, fontSize: 14, fontWeight: 600, cursor: "pointer",
};
