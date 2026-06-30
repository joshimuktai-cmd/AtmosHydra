/**
 * Field-style primitives — shared building blocks matching the new design.
 *
 * Pages are white, sections separated by thin blue top dividers. Each
 * section has a small UPPERCASE label and a giant bold value stacked
 * below. List rows use the same divider pattern with a big title + View →
 * affordance on the right.
 */
import React from "react";
import { ArrowRight } from "lucide-react";

export const FONT_FAM = "'Figtree', -apple-system, sans-serif";
export const BRAND_BLUE = "#2A6CF2";
export const TEXT_DARK = "#1A1640";
export const TEXT_MUTED = "#6B6980";
export const DIVIDER_BLUE = BRAND_BLUE;
export const ACCENT_ORANGE = "#FF9500";
export const ACCENT_RED = "#EB5545";
export const ACCENT_GREEN = "#34C759";
export const WHITE = "#FFFFFF";

/* --------------------------- Section --------------------------- */

export function Section({
  label,
  children,
  valueColor,
  large = true,
}: {
  label: string;
  children: React.ReactNode;
  valueColor?: string;
  large?: boolean;
}) {
  return (
    <section style={{ padding: "20px 0 24px", borderTop: `2px solid ${DIVIDER_BLUE}` }}>
      <div
        style={{
          fontSize: 16,
          fontWeight: 700,
          color: TEXT_DARK,
          fontFamily: FONT_FAM,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          marginBottom: 16,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: large ? 44 : 28,
          fontWeight: 700,
          lineHeight: 1.05,
          color: valueColor || TEXT_DARK,
          fontFamily: FONT_FAM,
          letterSpacing: "-0.02em",
          wordBreak: "break-word",
        }}
      >
        {children}
      </div>
    </section>
  );
}

/* --------------------------- ListRow --------------------------- */

export function ListRow({
  title,
  subtitle,
  subtitleColor,
  badge,
  onClick,
  viewLabel = "View",
}: {
  title: string;
  subtitle?: string;
  subtitleColor?: string;
  badge?: string | number;
  onClick?: () => void;
  viewLabel?: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        gap: 12,
        padding: "24px 0 28px",
        borderTop: `2px solid ${DIVIDER_BLUE}`,
        background: "transparent",
        border: "none",
        borderTopStyle: "solid",
        cursor: onClick ? "pointer" : "default",
        textAlign: "left",
        fontFamily: FONT_FAM,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
        <span
          style={{
            fontSize: 44,
            fontWeight: 700,
            lineHeight: 1.05,
            color: TEXT_DARK,
            letterSpacing: "-0.02em",
            fontFamily: FONT_FAM,
          }}
        >
          {title}
        </span>
        {onClick && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: 20,
              fontWeight: 500,
              color: TEXT_DARK,
              fontFamily: FONT_FAM,
              marginTop: 16,
              whiteSpace: "nowrap",
            }}
          >
            {viewLabel} <ArrowRight style={{ width: 18, height: 18, strokeWidth: 2 }} />
          </span>
        )}
      </div>
      {subtitle && (
        <span
          style={{
            fontSize: 20,
            fontWeight: 500,
            color: subtitleColor || TEXT_MUTED,
            fontFamily: FONT_FAM,
          }}
        >
          {subtitle}
        </span>
      )}
      {badge != null && (
        <span
          style={{
            display: "inline-flex",
            width: 44,
            height: 44,
            borderRadius: "50%",
            backgroundColor: BRAND_BLUE,
            color: WHITE,
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 700,
            fontFamily: FONT_FAM,
            marginTop: 4,
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

/* --------------------------- PageIntro --------------------------- */

export function PageIntro({ title, description }: { title: string; description?: string }) {
  return (
    <div style={{ padding: "20px 0 12px", fontFamily: FONT_FAM }}>
      <div style={{ fontSize: 24, fontWeight: 700, color: TEXT_DARK, letterSpacing: "-0.01em" }}>{title}</div>
      {description && (
        <div style={{ fontSize: 16, fontWeight: 400, color: TEXT_MUTED, marginTop: 8 }}>{description}</div>
      )}
    </div>
  );
}

/* --------------------------- Buttons --------------------------- */

const CTA_BASE: React.CSSProperties = {
  width: "100%",
  height: 56,
  borderRadius: 4,
  fontSize: 20,
  fontWeight: 700,
  fontFamily: FONT_FAM,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
};

export function PrimaryButton({
  children, onClick, style,
}: { children: React.ReactNode; onClick?: () => void; style?: React.CSSProperties }) {
  return (
    <button
      onClick={onClick}
      style={{
        ...CTA_BASE,
        border: "none",
        backgroundColor: BRAND_BLUE,
        color: WHITE,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children, onClick, variant = "outline", style,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "outline" | "red";
  style?: React.CSSProperties;
}) {
  const variantStyle: React.CSSProperties =
    variant === "red"
      ? { border: "none", backgroundColor: ACCENT_RED, color: WHITE }
      : { border: `2px solid ${TEXT_DARK}`, backgroundColor: WHITE, color: TEXT_DARK };
  return (
    <button
      onClick={onClick}
      style={{
        ...CTA_BASE,
        ...variantStyle,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/* --------------------------- Page wrapper --------------------------- */

export const pageWrap: React.CSSProperties = {
  padding: "8px 20px 120px",
  backgroundColor: WHITE,
  minHeight: "100%",
  fontFamily: FONT_FAM,
};

export const stickyFooter: React.CSSProperties = {
  position: "sticky",
  bottom: 0,
  left: 0,
  right: 0,
  padding: "16px 20px 20px",
  backgroundColor: WHITE,
  borderTop: `1px solid #EFEEF3`,
  display: "flex",
  gap: 12,
};
