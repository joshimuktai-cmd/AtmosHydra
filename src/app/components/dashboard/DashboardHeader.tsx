import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  PageHeader,
  SegmentedControl,
} from "../shared/PageHeader";
import { activeTheatre } from "../../data/mock-data";

const TIME_OPTIONS = [
  { label: "Live", value: "live" },
  { label: "1H", value: "1h" },
  { label: "6H", value: "6h" },
  { label: "24H", value: "24h" },
  { label: "7D", value: "7d" },
];

interface DashboardHeaderProps {
  timeRange: string;
  onTimeRangeChange: (v: string) => void;
  dashboardView: string;
  onDashboardViewChange: (v: string) => void;
}

const VIEW_TITLES: Record<string, string> = {
  threat: "Threat Dashboard",
  assets: "Assets Dashboard",
};

const VIEW_SUBTITLES: Record<string, string> = {
  threat: "Lifecycle, classification, severity, hourly patterns, exposed sites and engagement effectiveness",
  assets: "UAS + C-UAS fleet posture — class, deployment, manufacturer, capability, readiness and utilisation",
};

export function DashboardHeader({
  timeRange,
  onTimeRangeChange,
  dashboardView,
  onDashboardViewChange,
}: DashboardHeaderProps) {
  const [altitudeBand, setAltitudeBand] = React.useState("all");

  const viewTitle = VIEW_TITLES[dashboardView] || "Dashboard";
  const viewSubtitle = VIEW_SUBTITLES[dashboardView] || "";

  return (
    <PageHeader
      breadcrumbs={[
        { label: "Dashboard", href: "/" },
        { label: viewTitle },
      ]}
      title={viewTitle}
      subtitle={`${viewSubtitle} — ${activeTheatre.command_structure.unit} AOR.`}
      showAvatar={false}
      filtersLeft={
        <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
          <SegmentedControl
            options={TIME_OPTIONS}
            value={timeRange}
            onChange={onTimeRangeChange}
          />
        </div>
      }
      filtersRight={
        <div className="flex items-center" style={{ gap: "var(--space-3)" }}>
          <Select value={altitudeBand} onValueChange={setAltitudeBand}>
            <SelectTrigger
              className="h-[36px] bg-card"
              style={{
                borderRadius: "var(--radius-button)",
                border: "1px solid var(--border)",
                paddingLeft: "var(--space-4)",
                paddingRight: "var(--space-4)",
                fontFamily: "'Figtree', sans-serif",
                fontSize: "var(--text-sm)",
                minWidth: "180px",
                gap: "var(--space-2)",
              }}
            >
              <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)", color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif" }}>
                Altitude Band
              </span>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: "'Figtree', sans-serif" }}>
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="low">Low (0–500 ft)</SelectItem>
              <SelectItem value="mid">Mid (500–2000 ft)</SelectItem>
              <SelectItem value="high">High (2000+ ft)</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger
              className="h-[36px] bg-card"
              style={{
                borderRadius: "var(--radius-button)",
                border: "1px solid var(--border)",
                paddingLeft: "var(--space-4)",
                paddingRight: "var(--space-4)",
                fontFamily: "'Figtree', sans-serif",
                fontSize: "var(--text-sm)",
                minWidth: "180px",
                gap: "var(--space-2)",
              }}
            >
              <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-normal)", color: "var(--muted-foreground)", fontFamily: "'Figtree', sans-serif" }}>
                Priority Tier
              </span>
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, color: "var(--foreground)", fontFamily: "'Figtree', sans-serif" }}>
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="p1">P1 — Critical</SelectItem>
              <SelectItem value="p2">P2 — High</SelectItem>
              <SelectItem value="p3">P3 — Medium</SelectItem>
              <SelectItem value="p4">P4 — Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      }
    />
  );
}