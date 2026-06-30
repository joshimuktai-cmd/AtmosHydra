import React from "react";
import { useNavigate } from "react-router";
import svgPaths from "../../../imports/svg-x67e8xmn3m";
// figma:asset imports are not supported outside Figma — use a placeholder
const imgAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='8' r='4' fill='%236b7280'/%3E%3Cpath d='M4 20c0-4 3.6-7 8-7s8 3 8 7' fill='%236b7280'/%3E%3C/svg%3E";
import { Share2, Download, Search } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  SVG Breadcrumb Primitives (from Figma design library)             */
/* ------------------------------------------------------------------ */

function HomeIcon() {
  return (
    <div className="overflow-clip relative shrink-0" style={{ width: "20px", height: "20px" }}>
      <div className="absolute" style={{ inset: "9.45% 12.5% 12.5% 12.5%" }}>
        <div className="absolute" style={{ inset: "-5.34% -5.56%" }}>
          <svg className="block" style={{ width: "100%", height: "100%" }} fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
            <path d={svgPaths.p1b0ddd00} stroke="var(--muted-foreground)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function ChevronSeparator() {
  return (
    <div className="overflow-clip relative shrink-0" style={{ width: "16px", height: "16px" }}>
      <div className="absolute" style={{ bottom: "25%", left: "37.5%", right: "37.5%", top: "25%" }}>
        <div className="absolute" style={{ inset: "-8.33% -16.67%" }}>
          <svg className="block" style={{ width: "100%", height: "100%" }} fill="none" preserveAspectRatio="none" viewBox="0 0 5.33333 9.33333">
            <path d={svgPaths.p3ec8f700} stroke="var(--border)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Avatar Chip                                                       */
/* ------------------------------------------------------------------ */

function AvatarChip({ name, role }: { name: string; role: string }) {
  return (
    <div
      className="flex items-center relative"
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-button)",
        padding: "var(--space-2) var(--space-4)",
        gap: "var(--space-2)",
        height: "36px",
      }}
    >
      <div className="relative shrink-0 overflow-hidden" style={{ width: "24px", height: "24px", borderRadius: "var(--radius)" }}>
        <img alt={name} src={imgAvatar} className="absolute inset-0 object-cover pointer-events-none" style={{ width: "100%", height: "100%", borderRadius: "var(--radius)" }} />
      </div>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, lineHeight: "20px", color: "var(--card-foreground)", fontFamily: "'Figtree', sans-serif" }}>
        {name}
      </span>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)", lineHeight: "20px", color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif" }}>
        · {role}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Icon Button (square, outlined)                                    */
/* ------------------------------------------------------------------ */

function IconButton({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <button
      className="cursor-pointer flex items-center justify-center relative hover:bg-secondary transition-colors"
      style={{
        width: "36px",
        height: "36px",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-button)",
        backgroundColor: "var(--card)",
        padding: 0,
      }}
      title={title}
    >
      {icon}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  PageHeader — Shared header structure                              */
/* ------------------------------------------------------------------ */

export interface BreadcrumbItem {
  label: string;
  href?: string;
  /** In-page handler (e.g. return to a category landing held in component state). */
  onClick?: () => void;
}

export interface PageHeaderProps {
  /** Breadcrumb trail — last item renders as a context pill */
  breadcrumbs: BreadcrumbItem[];
  /** Page title */
  title: string;
  /** Optional leading badge (e.g. "FOE") — renders a red pill before the title. */
  badge?: string;
  /** Optional count — renders a green "Entries N" pill next to the title. */
  count?: number;
  /** Subtitle description */
  subtitle?: string;
  /** Primary CTA + extra buttons rendered to the right of title */
  rightActions?: React.ReactNode;
  /** Full-width search bar rendered as its own row below the title/subtitle. */
  search?: { value: string; onChange: (v: string) => void; placeholder?: string };
  /** Left-side filter content (segmented controls, search, etc.) */
  filtersLeft?: React.ReactNode;
  /** Right-side filter content (dropdowns, etc.) */
  filtersRight?: React.ReactNode;
  /** Show the avatar chip (default: true) */
  showAvatar?: boolean;
  /** Show share/export icon buttons (default: true) */
  showIconButtons?: boolean;
  /** Avatar display name override */
  avatarName?: string;
  /** Avatar role override */
  avatarRole?: string;
}

export function PageHeader({
  breadcrumbs,
  title,
  badge,
  count,
  subtitle,
  rightActions,
  search,
  filtersLeft,
  filtersRight,
  showAvatar = false,
  showIconButtons = false,
  avatarName = "Amit Desai",
  avatarRole = "Command Planner",
}: PageHeaderProps) {
  const navigate = useNavigate();
  const hasFilters = filtersLeft || filtersRight;

  return (
    <div
      className="shrink-0"
      style={{
        fontFamily: "'Figtree', sans-serif",
        backgroundColor: "var(--card)",
        borderBottom: "1px solid var(--border)",
        paddingTop: "var(--space-6)",
        paddingBottom: "var(--space-6)",
      }}
    >
      <div
        className="flex flex-col"
        style={{
          paddingLeft: "var(--space-6)",
          paddingRight: "var(--space-6)",
          gap: "var(--space-4)",
        }}
      >
        {/* ---- Row 1: Breadcrumbs ---- */}
        <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
          <button
            className="cursor-pointer bg-transparent border-0 p-[4px] rounded-[var(--radius)] hover:bg-secondary transition-colors flex items-center"
            onClick={() => navigate("/")}
            title="Home"
          >
            <HomeIcon />
          </button>

          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <div key={crumb.label + idx} className="flex items-center" style={{ gap: "var(--space-1)" }}>
                <ChevronSeparator />
                {isLast ? (
                  <div
                    className="flex items-center"
                    style={{
                      backgroundColor: "var(--secondary)",
                      borderRadius: "var(--radius)",
                      padding: "var(--space-1) var(--space-2)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "var(--text-sm)",
                        fontWeight: 600,
                        lineHeight: "20px",
                        color: "var(--card-foreground)",
                        fontFamily: "'Figtree', sans-serif",
                      }}
                    >
                      {crumb.label}
                    </span>
                  </div>
                ) : (
                  <button
                    className="cursor-pointer bg-transparent border-0 rounded-[var(--radius)] hover:bg-secondary transition-colors flex items-center"
                    style={{ padding: "var(--space-1) var(--space-2)" }}
                    onClick={() => crumb.onClick ? crumb.onClick() : crumb.href && navigate(crumb.href)}
                  >
                    <span
                      style={{
                        fontSize: "var(--text-sm)",
                        fontWeight: "var(--font-weight-medium)" as any,
                        lineHeight: "20px",
                        color: "var(--muted-foreground)",
                        fontFamily: "'Figtree', sans-serif",
                      }}
                    >
                      {crumb.label}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* ---- Row 2: Title + Right actions ---- */}
        <div className="flex items-center justify-between flex-wrap" style={{ gap: "var(--space-3)" }}>
          {/* Left: Title + subtitle */}
          <div className="flex flex-col flex-1" style={{ minWidth: "280px", gap: "var(--space-1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {badge && (
                <span
                  style={{
                    display: "inline-flex", alignItems: "center",
                    padding: "2px 10px", borderRadius: 999,
                    backgroundColor: "#FEF3F2", border: "1px solid #FECDCA", color: "#B42318",
                    fontSize: 12, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase",
                    fontFamily: "'Figtree', sans-serif", lineHeight: "20px",
                  }}
                >
                  {badge}
                </span>
              )}
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  lineHeight: "32px",
                  color: "var(--foreground)",
                  fontFamily: "'Figtree', sans-serif",
                  letterSpacing: "-0.02em",
                }}
              >
                {title}
              </span>
            </div>
            {subtitle && (
              <span
                style={{
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)" as any,
                  lineHeight: "20px",
                  color: "var(--muted-foreground)",
                  fontFamily: "'Figtree', sans-serif",
                }}
              >
                {subtitle}
              </span>
            )}
          </div>

          {/* Right: Action cluster */}
          <div className="flex items-center shrink-0" style={{ gap: "var(--space-3)" }}>
            {rightActions}
            {showAvatar && <AvatarChip name={avatarName} role={avatarRole} />}
            {showIconButtons && (
              <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
                <IconButton icon={<Share2 style={{ width: "16px", height: "16px", color: "var(--card-foreground)" }} />} title="Share" />
                <IconButton icon={<Download style={{ width: "16px", height: "16px", color: "var(--card-foreground)" }} />} title="Export" />
              </div>
            )}
          </div>
        </div>

        {/* ---- Full-width search bar (optional) ---- */}
        {search && (
          <div className="relative" style={{ width: "100%" }}>
            <Search
              className="absolute top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: "var(--space-4)", width: 16, height: 16, color: "var(--muted-foreground)" }}
            />
            <input
              value={search.value}
              onChange={(e) => search.onChange(e.target.value)}
              placeholder={search.placeholder ?? "Search…"}
              style={{
                width: "100%", boxSizing: "border-box", height: 44,
                paddingLeft: 40, paddingRight: "16px",
                borderRadius: "var(--radius-button)",
                border: "1px solid var(--edge-gray-300)",
                backgroundColor: "var(--card)", color: "var(--foreground)",
                boxShadow: "var(--edge-shadow-hairline)",
                fontFamily: "'Figtree', sans-serif", fontSize: "var(--text-sm)",
                outline: "none",
              }}
            />
          </div>
        )}

        {/* ---- Divider + Filters (optional) ---- */}
        {hasFilters && (
          <div className="flex flex-col" style={{ gap: "var(--space-4)" }}>
            <div style={{ height: "1px", backgroundColor: "var(--border)", width: "100%" }} />
            <div className="flex items-center justify-between flex-wrap" style={{ gap: "var(--space-3)" }}>
              <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
                {filtersLeft}
              </div>
              <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
                {filtersRight}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Segmented Control — reusable across pages                         */
/* ------------------------------------------------------------------ */

export function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div
      className="flex items-center relative"
      style={{
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        backgroundColor: "var(--muted)",
        overflow: "hidden",
        padding: "4px",
        gap: "4px",
      }}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className="cursor-pointer border-0 relative"
            style={{
              fontFamily: "'Figtree', sans-serif",
              fontSize: "var(--text-sm)",
              fontWeight: isActive ? 600 : ("var(--font-weight-normal)" as any),
              lineHeight: "20px",
              color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
              backgroundColor: isActive ? "var(--card)" : "transparent",
              padding: "var(--space-1) var(--space-3)",
              borderRadius: "calc(var(--radius) - 2px)",
              transition: "background-color 150ms, color 150ms, box-shadow 150ms",
              boxShadow: isActive ? "var(--elevation-xs)" : "none",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Filter Dropdown — styled label + value pattern                    */
/* ------------------------------------------------------------------ */

export function FilterDropdownTriggerStyle(): React.CSSProperties {
  return {
    borderRadius: "var(--radius-button)",
    border: "1px solid var(--border)",
    paddingLeft: "var(--space-4)",
    paddingRight: "var(--space-4)",
    fontFamily: "'Figtree', sans-serif",
    fontSize: "var(--text-sm)",
    minWidth: "180px",
    gap: "var(--space-2)",
  };
}

/* ------------------------------------------------------------------ */
/*  Primary CTA Button style                                          */
/* ------------------------------------------------------------------ */

export function PrimaryCTAButton({
  icon,
  label,
  onClick,
}: {
  icon?: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      className="cursor-pointer flex items-center justify-center overflow-clip relative transition-all duration-150"
      style={{
        backgroundColor: "var(--primary)",
        color: "var(--primary-foreground)",
        borderRadius: "var(--radius-button)",
        border: "none",
        padding: "var(--space-2) var(--space-4)",
        gap: "var(--space-2)",
        fontFamily: "'Figtree', sans-serif",
        fontSize: "var(--text-sm)",
        fontWeight: 600,
        lineHeight: "20px",
        height: "36px",
        transform: "scale(1)",
      }}
      onClick={onClick}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--primary-hover)"; }}
      onMouseDown={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(0.96)"; }}
      onMouseUp={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
      onMouseLeave={(e) => { const t = e.currentTarget as HTMLElement; t.style.transform = "scale(1)"; t.style.backgroundColor = "var(--primary)"; }}
      onFocus={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--ring-gray)"; }}
      onBlur={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
    >
      {icon}
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Secondary / Outline Button style                                   */
/* ------------------------------------------------------------------ */

export function OutlineActionButton({
  icon,
  label,
  onClick,
  variant = "default",
}: {
  icon?: React.ReactNode;
  label: string;
  onClick?: () => void;
  variant?: "default" | "destructive";
}) {
  return (
    <button
      className="cursor-pointer flex items-center justify-center overflow-clip relative hover:bg-secondary transition-all duration-150"
      style={{
        backgroundColor: "var(--card)",
        color: variant === "destructive" ? "var(--destructive)" : "var(--card-foreground)",
        borderRadius: "var(--radius-button)",
        border: `1px solid ${variant === "destructive" ? "var(--destructive)" : "var(--border)"}`,
        padding: "var(--space-2) var(--space-4)",
        gap: "var(--space-2)",
        fontFamily: "'Figtree', sans-serif",
        fontSize: "var(--text-sm)",
        fontWeight: "var(--font-weight-medium)" as any,
        lineHeight: "20px",
        height: "36px",
        transform: "scale(1)",
      }}
      onClick={onClick}
      onMouseDown={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(0.96)"; }}
      onMouseUp={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
    >
      {icon}
      {label}
    </button>
  );
}