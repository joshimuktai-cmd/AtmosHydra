/**
 * ErrorStatesPage — reference gallery of error / empty states as cards.
 *
 * Two products, two form-factors:
 *   • Atmos Eye    — field-reporter app → states shown as MOBILE cards
 *   • Atmos Bridge — edge sensor appliance → states shown as DESKTOP cards
 *
 * Copy-and-layout reference only (not wired into the live products).
 * Route: /error-states
 */
import React from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  WifiOff, Wifi, AlertCircle, Camera, MicOff, MapPin, Image as ImageIcon,
  HardDrive, UserX, FileWarning,
  Server, KeyRound, Unplug, Lock, Radio, Upload, Power, Cable,
  AlertTriangle, Copy, Gauge, RefreshCw,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

type Tone = "warning" | "error" | "neutral";

interface StateCard {
  icon: React.ComponentType<{ size?: number; color?: string }>;
  category: string;
  title: string;
  body: string;
  action?: string;
  tone: Tone;
}

/* ───────────────────────── Atmos Eye (mobile) ───────────────────────── */
const EYE_STATES: StateCard[] = [
  { icon: WifiOff, category: "Connectivity", tone: "warning",
    title: "Saved offline",
    body: "No signal — your report is saved and will send automatically when you're back online.",
  },
  { icon: Wifi, category: "Connectivity", tone: "warning",
    title: "Still uploading…",
    body: "Report sent. Photos and clips are finishing upload on a weak link.",
  },
  { icon: AlertCircle, category: "Connectivity", tone: "error",
    title: "Couldn't send report",
    body: "We've tried a few times but can't reach the network.",
    action: "Retry",
  },
  { icon: Camera, category: "Capture", tone: "error",
    title: "Camera unavailable",
    body: "Grant camera access to capture a sighting.",
    action: "Open settings",
  },
  { icon: MicOff, category: "Capture", tone: "warning",
    title: "Microphone blocked",
    body: "Allow microphone access to add a voice note.",
    action: "Open settings",
  },
  { icon: MapPin, category: "Capture", tone: "warning",
    title: "Location unavailable",
    body: "Turn on location so sightings are stamped with a position.",
    action: "Enable location",
  },
  { icon: ImageIcon, category: "Capture", tone: "error",
    title: "Attachment didn't upload",
    body: "This photo or clip couldn't be sent. Remove it or try again.",
    action: "Retry",
  },
  { icon: HardDrive, category: "Device", tone: "warning",
    title: "Storage full",
    body: "Free up space on your device to capture more media.",
  },
  { icon: UserX, category: "Account", tone: "error",
    title: "Signed out",
    body: "Your session expired. Sign in again — your draft is safe.",
    action: "Sign in",
  },
  { icon: FileWarning, category: "Report", tone: "warning",
    title: "Add the basics",
    body: "Pick a sighting type and confidence before you send.",
  },
];

/* ──────────────────────── Atmos Bridge (desktop) ─────────────────────── */
const BRIDGE_STATES: StateCard[] = [
  { icon: KeyRound, category: "Server link", tone: "error",
    title: "Pairing failed",
    body: "That pairing key is wrong, expired, or already used. Generate a new key and try again.",
    action: "Re-enter key",
  },
  { icon: Server, category: "Server link", tone: "error",
    title: "Server unreachable",
    body: "Can't reach the upstream server. Check the address and network.",
    action: "Retry",
  },
  { icon: Unplug, category: "Server link", tone: "error",
    title: "Connection lost",
    body: "The bridge link to the server dropped. Forwarding has stopped.",
    action: "Reconnect",
  },
  { icon: Lock, category: "Server link", tone: "error",
    title: "Authentication rejected",
    body: "The server refused the bridge's credentials. Re-pair to refresh them.",
    action: "Re-pair",
  },
  { icon: Radio, category: "Sensor", tone: "warning",
    title: "No data from sensor",
    body: "No frames in the heartbeat window. Check the sensor power, cable, and port.",
    action: "Refresh",
  },
  { icon: Upload, category: "Sensor", tone: "warning",
    title: "Not forwarding to server",
    body: "Data reaches the bridge but isn't being sent on — the server link may be down.",
    action: "Retry",
  },
  { icon: Power, category: "Sensor", tone: "error",
    title: "Sensor offline",
    body: "A previously-live sensor has gone dark. It may be powered off or disconnected.",
  },
  { icon: Cable, category: "Sensor", tone: "warning",
    title: "Port not responding",
    body: "Nothing is answering on the configured port. Check the wiring or pick another port.",
  },
  { icon: AlertTriangle, category: "Configuration", tone: "warning",
    title: "Protocol mismatch",
    body: "The sensor's output doesn't match the selected protocol or data format.",
  },
  { icon: Copy, category: "Configuration", tone: "warning",
    title: "Duplicate sensor ID",
    body: "A sensor with this ID is already registered on the bridge.",
  },
  { icon: Gauge, category: "Throughput", tone: "warning",
    title: "Backlog building",
    body: "Data is arriving faster than it can be forwarded; frames may be dropped.",
  },
  { icon: AlertCircle, category: "General", tone: "error",
    title: "Something went wrong",
    body: "An unexpected error stopped this action. Refresh and try again.",
    action: "Refresh",
  },
];

/* ──────────────────────────── Tone palette ───────────────────────────── */
function toneColors(tone: Tone): { fg: string; bg: string; border: string } {
  switch (tone) {
    case "error":   return { fg: "#D92D20", bg: "#FEF3F2", border: "#FECDCA" };
    case "warning": return { fg: "#B54708", bg: "#FFFAEB", border: "#FEDF89" };
    default:        return { fg: "#475467", bg: "#F9FAFB", border: "#EAECF0" };
  }
}

/* ─────────────────────────────── Cards ───────────────────────────────── */
function CategoryTag({ label, tone }: { label: string; tone: Tone }) {
  const c = toneColors(tone);
  return (
    <span style={{
      display: "inline-block", padding: "4px 8px", borderRadius: "var(--radius-tag)",
      backgroundColor: c.bg, border: `1px solid ${c.border}`, color: c.fg,
      fontSize: 12, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase",
      fontFamily: FG, whiteSpace: "nowrap",
    }}>{label}</span>
  );
}

function ActionButton({ label, primary }: { label: string; primary?: boolean }) {
  return (
    <button style={{
      width: primary ? "100%" : "auto",
      height: 40, padding: "0 16px", borderRadius: "var(--radius-button)",
      border: primary ? "none" : "1px solid var(--edge-gray-300)",
      backgroundColor: primary ? "var(--primary)" : "var(--card)",
      color: primary ? "var(--primary-foreground)" : "var(--foreground)",
      fontFamily: FG, fontSize: 14, fontWeight: 600, cursor: "pointer",
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    }}>
      <RefreshCw size={14} /> {label}
    </button>
  );
}

/** Mobile card — full-width in a phone column, big title, full-width CTA. */
function MobileCard({ s }: { s: StateCard }) {
  const c = toneColors(s.tone);
  const Icon = s.icon;
  return (
    <div style={{
      border: "1px solid var(--edge-gray-200)", borderRadius: "var(--radius-card)",
      backgroundColor: "var(--card)", boxShadow: "var(--edge-shadow-hairline)",
      padding: 20, display: "flex", flexDirection: "column", gap: 16,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{
          width: 48, height: 48, borderRadius: "var(--radius-card)",
          backgroundColor: c.bg, border: `1px solid ${c.border}`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={22} color={c.fg} />
        </div>
        <CategoryTag label={s.category} tone={s.tone} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)", letterSpacing: -0.2 }}>{s.title}</div>
        <div style={{ fontSize: 14, lineHeight: 1.5, color: "var(--muted-foreground)" }}>{s.body}</div>
      </div>
      {s.action && <ActionButton label={s.action} primary />}
    </div>
  );
}

/** Desktop card — grid tile, inline action. */
function DesktopCard({ s }: { s: StateCard }) {
  const c = toneColors(s.tone);
  const Icon = s.icon;
  return (
    <div style={{
      border: "1px solid var(--edge-gray-200)", borderRadius: "var(--radius-card)",
      backgroundColor: "var(--card)", boxShadow: "var(--edge-shadow-hairline)",
      padding: 16, display: "flex", flexDirection: "column", gap: 12, minHeight: 168,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{
          width: 40, height: 40, borderRadius: "var(--radius-button)",
          backgroundColor: c.bg, border: `1px solid ${c.border}`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={18} color={c.fg} />
        </div>
        <CategoryTag label={s.category} tone={s.tone} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>{s.title}</div>
        <div style={{ fontSize: 12, lineHeight: 1.5, color: "var(--muted-foreground)" }}>{s.body}</div>
      </div>
      {s.action && <div><ActionButton label={s.action} /></div>}
    </div>
  );
}

/* ──────────────────────────────── Page ───────────────────────────────── */
export function ErrorStatesPage() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: "100vh", backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: "1px solid var(--border)", backgroundColor: "var(--card)",
        padding: "20px 28px", display: "flex", alignItems: "center", gap: 16,
      }}>
        <button onClick={() => navigate(-1)} aria-label="Back" style={{
          width: 36, height: 36, borderRadius: "var(--radius-button)",
          border: "1px solid var(--edge-gray-300)", backgroundColor: "var(--card)",
          cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}>
          <ArrowLeft size={16} />
        </button>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.2 }}>Error &amp; empty states</div>
          <div style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: 4 }}>
            Reference copy and layout for Atmos Eye (mobile) and Atmos Bridge (desktop).
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 28px 64px" }}>
        {/* Atmos Eye — mobile */}
        <SectionHeading title="Atmos Eye" sub="Field reporter · mobile" />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div style={{
            width: 390, maxWidth: "100%",
            display: "flex", flexDirection: "column", gap: 16,
          }}>
            {EYE_STATES.map((s) => <MobileCard key={s.title} s={s} />)}
          </div>
        </div>

        {/* Atmos Bridge — desktop */}
        <div style={{ marginTop: 48 }}>
          <SectionHeading title="Atmos Bridge" sub="Edge sensor appliance · desktop" />
          <div style={{
            display: "grid", gap: 16,
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          }}>
            {BRIDGE_STATES.map((s) => <DesktopCard key={s.title} s={s} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ marginBottom: 20, display: "flex", alignItems: "baseline", gap: 12 }}>
      <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: -0.1 }}>{title}</span>
      <span style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: 0.4, fontWeight: 600 }}>{sub}</span>
    </div>
  );
}
