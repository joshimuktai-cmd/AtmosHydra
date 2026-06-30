/**
 * EdgeSelect — the single custom dropdown for the whole suite.
 *
 * Replaces every native <select> so menus look identical everywhere: a styled
 * trigger with a chevron, and a rounded popover with hover highlight + an indigo
 * checkmark on the selected row (never the OS/system dropdown).
 *
 * Plain API so swapping a native <select> is mechanical:
 *   <EdgeSelect value={v} onChange={setV} options={["A","B"]} placeholder="Select…" />
 * Options may be strings or { label, value, disabled }.
 *
 * Built on @radix-ui/react-select for accessible keyboard / focus / portal
 * behaviour. (Radix forbids empty-string item values — pass "" as the current
 * value to show the placeholder; empty-valued options are dropped.)
 */
import * as React from "react";
import * as RS from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";

const FG = "'Figtree', sans-serif";
/** Selected-row checkmark — the blue/indigo accent from the spec screenshot. */
const CHECK_INDIGO = "#5B5BD6";

export type EdgeSelectOption = string | { label: string; value: string; disabled?: boolean; count?: number };

/** Small rounded count pill shown in place of a "(12)" suffix. */
function CountPill({ n }: { n: number }) {
  return (
    <span style={{
      flexShrink: 0,
      minWidth: 20, height: 20, padding: "0 6px",
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      borderRadius: 999, backgroundColor: "var(--edge-gray-100)",
      border: "1px solid var(--edge-gray-200)",
      fontSize: 11, fontWeight: 600, lineHeight: 1, color: "var(--muted-foreground)",
    }}>{n}</span>
  );
}

/* Hover / selected / disabled states need real CSS (Radix data-attributes). */
const STYLE_ID = "edge-select-styles";
function useEdgeSelectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = `
    .edge-select-item[data-highlighted] { background-color: var(--edge-gray-100); }
    .edge-select-item[data-state="checked"] { background-color: var(--edge-gray-50); font-weight: 500; }
    .edge-select-item[data-disabled] { opacity: .45; cursor: not-allowed; }
    .edge-select-trigger [data-placeholder] { color: var(--muted-foreground); }
  `;
  document.head.appendChild(el);
}

export function EdgeSelect({
  value, onChange, options, placeholder = "Select…",
  disabled, ariaLabel, height = 44, width,
}: {
  value: string;
  onChange: (v: string) => void;
  options: EdgeSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  height?: number;
  width?: number | string;
}) {
  useEdgeSelectStyles();

  const opts = React.useMemo(() => {
    const list = options
      .map((o) => (typeof o === "string" ? { label: o, value: o, disabled: false } : { disabled: false, ...o }))
      .filter((o) => o.value !== "");
    // Preserve a current value that isn't in the option list (mirrors the old
    // synthetic-option behaviour so edit forms don't lose existing data).
    if (value && !list.some((o) => o.value === value)) {
      list.unshift({ label: value, value, disabled: false });
    }
    return list;
  }, [options, value]);

  const current = opts.find((o) => o.value === value);

  return (
    <RS.Root value={value || undefined} onValueChange={onChange} disabled={disabled}>
      <RS.Trigger
        aria-label={ariaLabel}
        className="edge-select-trigger"
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 8, width: width ?? "100%", boxSizing: "border-box",
          height, padding: "0 16px",
          borderRadius: "var(--radius-button)", border: "1px solid var(--edge-gray-300)",
          backgroundColor: "var(--card)", color: "var(--foreground)",
          fontFamily: FG, fontSize: 14, fontWeight: 500, textAlign: "left",
          boxShadow: "var(--edge-shadow-hairline)",
          cursor: disabled ? "not-allowed" : "pointer", outline: "none",
        }}
        onFocus={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = "var(--ring-gray)";
          (e.currentTarget as HTMLElement).style.borderColor = "var(--edge-gray-400)";
        }}
        onBlur={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = "var(--edge-shadow-hairline)";
          (e.currentTarget as HTMLElement).style.borderColor = "var(--edge-gray-300)";
        }}
      >
        {/* Radix renders the selected label or the placeholder; the count pill
            (if any) sits beside it, and the chevron stays right-aligned. */}
        <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1, overflow: "hidden" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            <RS.Value placeholder={placeholder} />
          </span>
          {current?.count != null && <CountPill n={current.count} />}
        </span>
        <RS.Icon asChild>
          <ChevronDown size={18} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
        </RS.Icon>
      </RS.Trigger>

      <RS.Portal>
        <RS.Content
          position="popper"
          sideOffset={6}
          style={{
            zIndex: 120,
            minWidth: "var(--radix-select-trigger-width)",
            maxHeight: "var(--radix-select-content-available-height)",
            backgroundColor: "var(--card)",
            border: "1px solid var(--edge-gray-200)",
            borderRadius: "var(--radius-card)",
            boxShadow: "0 12px 32px rgba(16,24,40,0.12), 0 2px 6px rgba(16,24,40,0.06)",
            padding: 8, fontFamily: FG, overflow: "hidden",
          }}
        >
          <RS.Viewport style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {opts.map((o) => (
              <RS.Item
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className="edge-select-item"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  gap: 8, height: 40, padding: "0 12px",
                  borderRadius: "var(--radius-button)", fontSize: 14, color: "var(--foreground)",
                  cursor: "pointer", userSelect: "none", outline: "none", position: "relative",
                }}
              >
                <RS.ItemText>{o.label}</RS.ItemText>
                {o.count != null && (
                  <span style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
                    <CountPill n={o.count} />
                  </span>
                )}
              </RS.Item>
            ))}
          </RS.Viewport>
        </RS.Content>
      </RS.Portal>
    </RS.Root>
  );
}
