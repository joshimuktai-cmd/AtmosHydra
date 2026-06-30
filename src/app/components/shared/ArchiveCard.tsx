/**
 * ArchiveCard — the single card style for archive-style landing pages
 * (Catalogue, Reports, Inventory).
 *
 * Layout:
 *   ┌────────────────────────────────────────┐
 *   │ ┌────────────────────────────────────┐ │  ← rounded image area (top)
 *   │ │                                    │ │
 *   │ │      [hero image / icon scene]     │ │
 *   │ │                                    │ │
 *   │ └────────────────────────────────────┘ │
 *   │                                        │
 *   │  Title                              ↗  │  ← title row with arrow
 *   │                                        │
 *   │  Short description text spanning       │
 *   │  one or two lines below the title.     │
 *   └────────────────────────────────────────┘
 *
 * Card background uses --secondary (light pastel), so the inset image area
 * (--card) reads as a panel inside the card.
 */

import React from "react";
import { ArrowUpRight } from "lucide-react";

const FG = "'Figtree', sans-serif";

export interface ArchiveCardProps {
  title: string;
  description: string;
  /**
   * Hero scene rendered inside the image area at the top of the card.
   * Pass either a centered icon component (typical) or any JSX (image, svg).
   * The component handles the rounded panel + soft background gradient.
   */
  hero: React.ReactNode;
  /** Accent colour used by the hero background gradient. */
  accent: string;
  /** Optional secondary stop for the hero gradient (defaults to a darker accent). */
  accentSecondary?: string;
  onClick?: () => void;
}

export function ArchiveCard({
  title, description, hero, accent, accentSecondary, onClick,
}: ArchiveCardProps) {
  const secondary = accentSecondary ?? accent;
  return (
    <button onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 12px 28px rgba(16,24,40,0.10), 0 4px 8px rgba(16,24,40,0.06)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 1px 2px rgba(16,24,40,0.04), 0 4px 12px rgba(16,24,40,0.05)";
      }}
      style={{
        // Outer card — minimal white surface, soft shadow, 2px corners
        position: "relative",
        backgroundColor: "#FFFFFF",
        border: "1px solid #EAECF0",
        borderRadius: 2,
        padding: 12,
        cursor: onClick ? "pointer" : "default",
        textAlign: "left",
        fontFamily: FG,
        boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 4px 12px rgba(16,24,40,0.05)",
        transition: "transform 160ms, box-shadow 160ms",
        display: "flex", flexDirection: "column", gap: 16,
        color: "#101828",
        width: "100%",
      }}>

      {/* Inset image / hero panel */}
      <div style={{
        position: "relative",
        borderRadius: 2,
        height: 200,
        overflow: "hidden",
        background: `radial-gradient(circle at 30% 35%, ${accent}28 0%, transparent 60%),
                     radial-gradient(circle at 75% 70%, ${secondary}30 0%, transparent 65%),
                     linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%)`,
        border: "1px solid #EAECF0",
      }}>
        {/* Subtle decorative dots */}
        <svg width="100%" height="100%" viewBox="0 0 320 200" preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, opacity: 0.4 }}>
          <defs>
            <pattern id={`dot-${accent.replace("#", "")}`} x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.8" fill={accent} fillOpacity="0.18" />
            </pattern>
          </defs>
          <rect width="320" height="200" fill={`url(#dot-${accent.replace("#", "")})`} />
        </svg>

        {/* Hero content centered */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {hero}
        </div>
      </div>

      {/* Title row */}
      <div style={{
        padding: "4px 8px 0",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <span style={{
          flex: 1, minWidth: 0,
          fontSize: 20, fontWeight: 700, color: "var(--foreground)",
          letterSpacing: -0.1,
        }}>{title}</span>
        <ArrowUpRight size={20} color="var(--foreground)" />
      </div>

      {/* Description — shown in full (no line clamp, so nothing is cropped) */}
      <p style={{
        margin: 0, padding: "0 8px 8px",
        fontSize: 14, color: "var(--muted-foreground)",
        lineHeight: 1.5,
      }}>{description}</p>
    </button>
  );
}

/**
 * Convenience hero — a large icon centered on the soft gradient panel.
 * Used by all three archive landings unless a richer scene is supplied.
 */
export function HeroIcon({
  Icon, accent,
}: { Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>; accent: string }) {
  return (
    <div style={{
      width: 92, height: 92, borderRadius: 2,
      backgroundColor: "#ffffff",
      boxShadow: `0 8px 22px ${accent}30, 0 2px 6px rgba(0,0,0,0.06)`,
      border: `1px solid ${accent}40`,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <Icon size={48} color={accent} strokeWidth={1.6} />
    </div>
  );
}

/**
 * Container that lays out a grid of ArchiveCards consistently across landings.
 *
 * Cards have a fixed max-width (360px) so a 2-card landing (e.g. Tasks)
 * does not stretch the cards wider than a 3- or 5-card landing.
 */
export function ArchiveGrid({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(320px, 360px))",
      gap: 20,
    }}>{children}</div>
  );
}
