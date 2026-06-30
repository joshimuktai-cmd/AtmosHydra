/**
 * CatalogHubPage — single landing for the unified Catalog module.
 *
 * Page layout:
 *   - Left: title + short description.
 *   - Right panel: a quiet list with two chevron rows — Types and Inventory.
 *
 * No big card art — just a clean menu the operator can scan and tap.
 */

import { Layers, Boxes, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";

const FG = "'Figtree', sans-serif";

export function CatalogHubPage() {
  const navigate = useNavigate();
  return (
    <div style={{
      flex: 1, overflow: "auto",
      backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)",
      padding: "24px 28px",
    }}>
      <div style={{
        maxWidth: 1280, margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "1fr 380px",
        gap: 28,
        alignItems: "start",
      }}>
        {/* Left — title + description */}
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Catalog</h1>
          <p style={{
            fontSize: 14, color: "var(--muted-foreground)",
            margin: "4px 0 16px", lineHeight: 1.55,
            maxWidth: 520,
          }}>
            The unified surface for reference data and deployed assets.
            Use <strong>Types</strong> to browse the master equipment
            catalogues (sensor models, UAS airframes, counter-UAS systems),
            and <strong>Inventory</strong> for the instances that are
            actually in the field — plus the vital areas and vital points
            they defend.
          </p>
        </div>

        {/* Right panel — chevron list */}
        <div style={{
          backgroundColor: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: 2,
          overflow: "hidden",
          boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 4px 12px rgba(16,24,40,0.05)",
        }}>
          <ChevronRow
            tint="#3b82f6"
            icon={<Layers size={16} color="#3b82f6" />}
            title="Types"
            subtitle="Sensors · UAS · CUAS"
            onClick={() => navigate("/catalog/types")}
          />
          <ChevronRow
            tint="#10b981"
            icon={<Boxes size={16} color="#10b981" />}
            title="Inventory"
            subtitle="CUAS · UAS · Sensors · Vital area · Vital point"
            onClick={() => navigate("/catalog/inventory")}
            isLast
          />
        </div>
      </div>
    </div>
  );
}

function ChevronRow({
  tint, icon, title, subtitle, onClick, isLast,
}: {
  tint: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
  isLast?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F9FAFB")}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
      style={{
        display: "flex", alignItems: "center", gap: 16,
        width: "100%", padding: "16px 16px",
        border: "none",
        borderBottom: isLast ? "none" : "1px solid #EAECF0",
        backgroundColor: "transparent",
        cursor: "pointer", textAlign: "left",
        fontFamily: FG,
        color: "var(--foreground)",
      }}
    >
      <div style={{
        width: 32, height: 32, borderRadius: 2, flexShrink: 0,
        backgroundColor: `${tint}15`,
        border: `1px solid ${tint}40`,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#101828" }}>{title}</div>
        <div style={{
          fontSize: 12, color: "#475467",
          marginTop: 4, fontWeight: 400,
        }}>{subtitle}</div>
      </div>
      <ChevronRight size={16} color="#98A2B3" />
    </button>
  );
}
