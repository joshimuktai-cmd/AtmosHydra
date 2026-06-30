/**
 * SearchSelect — single-select dropdown that is search-first.
 *
 * The trigger shows the selected value with a SEARCH icon (not a chevron);
 * clicking turns that same box into a search bar (type to filter), with the
 * matching options listed below. Used for every Model / Operator picker so the
 * interaction is consistent across Inventory, Catalogue and Atmos Bridge.
 *
 * The search bar + menu are fixed-positioned (computed from the trigger rect)
 * so they're never clipped by a scrolling form container.
 */
import { useRef, useState } from "react";
import { Search, Check } from "lucide-react";

const FG = "'Figtree', sans-serif";

export type SearchSelectOption = string | { label: string; value: string };
const optLabel = (o: SearchSelectOption) => (typeof o === "string" ? o : o.label);
const optValue = (o: SearchSelectOption) => (typeof o === "string" ? o : o.value);

const boxStyle: React.CSSProperties = {
  width: "100%", height: 44, boxSizing: "border-box", padding: "0 12px",
  borderRadius: "var(--radius-button)", border: "1px solid var(--edge-gray-300)",
  backgroundColor: "var(--card)", color: "var(--foreground)",
  boxShadow: "var(--edge-shadow-hairline)", fontFamily: FG, fontSize: 14,
};
const formLabel: React.CSSProperties = {
  fontSize: 14, fontWeight: 500, color: "#475467", marginBottom: 8,
};

export function SearchSelect({
  label, value, onChange, options, placeholder = "Select…",
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: SearchSelectOption[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [q, setQ] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);

  const match = options.find((o) => optValue(o) === value);
  const selectedLabel = match ? optLabel(match) : value;
  const filtered = options.filter((o) => optLabel(o).toLowerCase().includes(q.trim().toLowerCase()));

  const openMenu = () => { setRect(triggerRef.current?.getBoundingClientRect() ?? null); setQ(""); setOpen(true); };

  const inner = (
    <>
      {/* Trigger — selected value + search icon (kept in flow for layout). */}
      <button ref={triggerRef} type="button" onClick={() => (open ? setOpen(false) : openMenu())}
        style={{ ...boxStyle, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, cursor: "pointer", textAlign: "left" }}>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: selectedLabel ? "#1d2939" : "#98A2B3" }}>
          {selectedLabel || placeholder}
        </span>
        <Search size={16} color="var(--muted-foreground)" style={{ flexShrink: 0 }} />
      </button>

      {open && rect && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 1000 }} />
          {/* The same box becomes a search bar (fixed over the trigger, above overlay). */}
          <div style={{
            position: "fixed", top: rect.top, left: rect.left, width: rect.width, height: rect.height,
            zIndex: 1001, boxSizing: "border-box",
            borderRadius: "var(--radius-button)", border: "1px solid var(--edge-gray-400)",
            backgroundColor: "var(--card)", boxShadow: "var(--ring-gray)",
            display: "flex", alignItems: "center", gap: 8, padding: "0 12px", fontFamily: FG,
          }}>
            <Search size={16} color="var(--muted-foreground)" style={{ flexShrink: 0 }} />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${label ?? ""}…`.replace("  ", " ")}
              style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", fontFamily: FG, fontSize: 14, color: "var(--foreground)" }} />
          </div>
          {/* Filtered options */}
          <div style={{
            position: "fixed", top: rect.bottom + 4, left: rect.left, width: rect.width, zIndex: 1001,
            backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
            boxShadow: "var(--elevation-xl)", overflow: "hidden", fontFamily: FG,
          }}>
            <div style={{ maxHeight: 240, overflowY: "auto", padding: 4 }}>
              {filtered.length === 0 ? (
                <div style={{ padding: "10px 12px", fontSize: 13, color: "var(--muted-foreground)" }}>No matches.</div>
              ) : filtered.map((o) => {
                const on = optValue(o) === value;
                return (
                  <button key={optValue(o)} type="button" onClick={() => { onChange(optValue(o)); setOpen(false); }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--secondary)")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "10px 12px", border: "none", backgroundColor: "transparent", borderRadius: "var(--radius-button)", cursor: "pointer", fontFamily: FG, fontSize: 14, color: "var(--foreground)", textAlign: "left" }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{optLabel(o)}</span>
                    {on && <Check size={14} color="var(--primary)" style={{ flexShrink: 0 }} />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
  if (!label) return inner;
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      {inner}
    </label>
  );
}
