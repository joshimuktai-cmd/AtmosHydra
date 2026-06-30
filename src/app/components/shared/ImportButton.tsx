/**
 * ImportButton — secondary "Import" CTA for table headers (CSV import).
 *
 * Sits to the left of the primary "New / Add" CTA on inventory & model tables.
 * Opens a file picker; the chosen CSV is handed to `onImport` (prototype:
 * callers may no-op or wire real parsing later).
 */
import { useRef } from "react";
import { Upload } from "lucide-react";

const FG = "'Figtree', sans-serif";

export function ImportButton({ onImport }: { onImport?: (file: File) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          height: 40, padding: "0 16px", borderRadius: "var(--radius-button)",
          border: "1px solid var(--border)", backgroundColor: "var(--card)",
          color: "var(--foreground)", cursor: "pointer", flexShrink: 0,
          fontFamily: FG, fontSize: 14, fontWeight: 600, letterSpacing: -0.1,
        }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "var(--card)"; }}
      >
        <Upload size={16} /> Import
      </button>
      <input
        ref={ref} type="file" accept=".csv,text/csv" style={{ display: "none" }}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport?.(f); e.target.value = ""; }}
      />
    </>
  );
}
