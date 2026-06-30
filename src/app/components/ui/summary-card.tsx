import React from "react";
import svgPaths from "../../../imports/svg-29qgwh2p2a";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export type TrendDirection = "up" | "down";

export interface SummaryCardProps {
  /** Card title — short, left-aligned top-left */
  title: string;
  /** Large primary value displayed prominently */
  value: string;
  /** Trend percentage (e.g. "40%"). Omit to hide trend group entirely. */
  trendValue?: string;
  /** Trend direction — controls arrow and color palette */
  trendDirection?: TrendDirection;
  /** Override the "vs previous period" label */
  trendLabel?: string;
  /** Type breakdown subtitle shown below the value */
  subtitle?: string;
  /** Callback when the card body is clicked */
  onClick?: () => void;
  /** Overflow menu items */
  menuItems?: { label: string; onClick: () => void }[];
}

const FG = "'Figtree', sans-serif";

export function SummaryCard({
  title,
  value,
  trendValue,
  trendDirection = "up",
  trendLabel = "vs last month",
  subtitle,
  onClick,
  menuItems,
}: SummaryCardProps) {
  const isUp = trendDirection === "up";

  return (
    <div
      className={`relative${onClick ? " cursor-pointer" : ""}`}
      style={{
        fontFamily: FG,
        backgroundColor: "var(--card)",
        borderRadius: 4,
        minWidth: 0,
        transition: "transform 200ms ease, box-shadow 200ms ease",
      }}
      onClick={onClick}
      onMouseEnter={e => {
        if (onClick) {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--elevation-card-hover)";
        }
      }}
      onMouseLeave={e => {
        if (onClick) {
          (e.currentTarget as HTMLDivElement).style.transform = "";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "";
        }
      }}
    >
      {/* Border + shadow overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          borderRadius: 4,
          border: "1px solid var(--border)",
          boxShadow: "var(--elevation-card)",
        }}
      />

      {/* Card content */}
      <div
        className="flex flex-col items-start relative w-full"
        style={{ padding: "var(--space-6)", gap: "var(--space-3)" }}
      >
        {/* Row 1: Title (left) + Info icon (right) */}
        <div className="flex items-center justify-between w-full">
          <p
            style={{
              fontSize: "var(--text-base)",
              fontWeight: "var(--font-weight-medium)",
              lineHeight: "20px",
              color: "var(--muted-foreground)",
              fontFamily: FG,
            }}
          >
            {title}
          </p>

          {/* Info circle icon — top-right */}
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="cursor-pointer p-0 border-0 bg-transparent flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path
                      d={svgPaths.p1f3a5600}
                      stroke="var(--border)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.66667"
                      transform="translate(0.833, 0.833)"
                    />
                  </svg>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {menuItems && menuItems.length > 0 ? (
                  menuItems.map((item) => (
                    <DropdownMenuItem key={item.label} onClick={item.onClick}>
                      {item.label}
                    </DropdownMenuItem>
                  ))
                ) : (
                  <div>
                    <DropdownMenuItem>View details</DropdownMenuItem>
                    <DropdownMenuItem>Open in Map</DropdownMenuItem>
                    <DropdownMenuItem>Export</DropdownMenuItem>
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Row 2: Value (left) + Trend group (right) */}
        <div
          className="flex items-center justify-between w-full flex-wrap"
          style={{ gap: "var(--space-3)" }}
        >
          {/* Primary value */}
          <p
            style={{
              fontSize: "var(--text-2xl)",
              fontWeight: 700,
              lineHeight: "32px",
              color: "var(--foreground)",
              fontFamily: FG,
              letterSpacing: "-0.03em",
            }}
          >
            {value}
          </p>

          {/* Trend group — pill badge + "vs last month" */}
          {trendValue ? (
            <div
              className="flex items-center shrink-0"
              style={{ gap: "var(--space-2)" }}
            >
              {/* Trend pill — round pill per Figma design */}
              <div
                className="shrink-0 relative"
                style={{
                  borderRadius: "999px",
                  backgroundColor: isUp
                    ? "var(--badge-success-bg)"
                    : "var(--badge-error-bg)",
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    borderRadius: "999px",
                    border: `1px solid ${
                      isUp
                        ? "var(--badge-success-border)"
                        : "var(--badge-error-border)"
                    }`,
                  }}
                />
                <div
                  className="flex items-center justify-center"
                  style={{
                    padding: "var(--space-1) var(--space-2)",
                    gap: "4px",
                  }}
                >
                  {/* Arrow icon */}
                  <div
                    className="shrink-0 overflow-clip relative"
                    style={{ width: "20px", height: "20px" }}
                  >
                    <div className="absolute" style={{ inset: "20.83%" }}>
                      <div className="absolute" style={{ inset: "-8.57%" }}>
                        <svg
                          className="block"
                          style={{ width: "100%", height: "100%" }}
                          fill="none"
                          preserveAspectRatio="none"
                          viewBox="0 0 13.6667 13.6667"
                        >
                          <path
                            d={
                              isUp
                                ? svgPaths.p242052e0
                                : svgPaths.p2e1b3c60
                            }
                            stroke={
                              isUp
                                ? "var(--badge-success-text)"
                                : "var(--destructive)"
                            }
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                  {/* Percentage text */}
                  <p
                    className="shrink-0 text-center"
                    style={{
                      fontSize: "var(--text-base)",
                      fontWeight: "var(--font-weight-medium)",
                      lineHeight: "20px",
                      color: isUp
                        ? "var(--badge-success-text)"
                        : "var(--badge-error-text)",
                      fontFamily: FG,
                    }}
                  >
                    {trendValue}
                  </p>
                </div>
              </div>

              {/* "vs last month" */}
              <p
                className="shrink-0"
                style={{
                  fontSize: "var(--text-base)",
                  fontWeight: "var(--font-weight-medium)",
                  lineHeight: "20px",
                  color: "var(--muted-foreground)",
                  fontFamily: FG,
                  whiteSpace: "nowrap",
                }}
              >
                {trendLabel}
              </p>
            </div>
          ) : null}
        </div>

        {/* Type breakdown subtitle */}
        {subtitle && (
          <p
            style={{
              fontSize: "var(--text-xs)",
              lineHeight: "16px",
              color: "var(--muted-foreground)",
              fontFamily: FG,
              margin: 0,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
