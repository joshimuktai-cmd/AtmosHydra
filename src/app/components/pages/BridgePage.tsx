/**
 * BridgePage — Atmos Bridge (sender-only).
 *
 * Per the simplified pilot brief, Atmos Bridge is only the civilian-side
 * SENDER UI. The receiver runs as a separate appliance and is not part
 * of this web surface.
 *
 * 3-column shell — a slim icon rail, a ~25% side panel, and an always-on QR:
 *
 *   ┌────┬───────────────┬─────────────────────────────────────────┐
 *   │ ▦  │  Transfer     │                                         │
 *   │ ⚙  │  History  ↕   │          big always-on QR               │
 *   │ 👤 │  Configuration│      timer · transmit controls          │
 *   └────┴───────────────┴─────────────────────────────────────────┘
 *
 * The icon rail switches the 25% panel between Transfer History and
 * Configuration (which includes the per-sender testing flow). The QR + its
 * transmit controls stay visible in the main column at all times.
 */

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  Play, Power,
  Plus, ChevronLeft, ChevronRight, Check,
  QrCode, Settings as SettingsIcon,
  History as HistoryIcon, Download, Maximize2, Minimize2, Pencil,
  LogOut, AlertTriangle, Info,
} from "lucide-react";
import {
  getBridgeTransfers, subscribeVisualSitrep,
  type BridgeSenderState,
} from "../../data/visual-sitrep";
import { BadgeListCell } from "../shared/EdgeTable";
import { EdgeSelect } from "../shared/EdgeSelect";
import { type BadgeColorFamily } from "../shared/StatusBadge";

const FG = "'Figtree', sans-serif";

/** Figtree code style for IDs/codes/hashes — reads as a code without a mono
 *  font (tabular figures + slight tracking). */
const codeSty: React.CSSProperties = {
  fontFamily: FG,
  fontVariantNumeric: "tabular-nums",
  letterSpacing: 0.2,
};

/** A single SITREP id rendered as a subtle rounded chip. Clickable when
 *  `onClick` is supplied (opens the SITREP's expanded detail). */
function SitrepChip({ id, onClick }: { id: string; onClick?: () => void }) {
  const sty: React.CSSProperties = {
    ...codeSty,
    padding: "2px 8px", borderRadius: 6,
    backgroundColor: "var(--secondary)",
    border: "1px solid var(--border)",
    fontSize: 12, fontWeight: 500,
    color: "var(--foreground)",
    whiteSpace: "nowrap",
  };
  if (onClick) {
    return <button type="button" onClick={onClick} style={{ ...sty, cursor: "pointer", fontFamily: FG }}>{id}</button>;
  }
  return <span style={sty}>{id}</span>;
}

/** Wrapping list of SITREP chips with an optional "+N more" overflow chip. */
function SitrepChips({ ids, max, onSelect }: { ids: string[]; max?: number; onSelect?: (id: string) => void }) {
  const shown = max != null ? ids.slice(0, max) : ids;
  const overflow = max != null ? ids.length - shown.length : 0;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "flex-end" }}>
      {shown.map((id, i) => <SitrepChip key={`${id}-${i}`} id={id} onClick={onSelect ? () => onSelect(id) : undefined} />)}
      {overflow > 0 && (
        <span style={{
          ...codeSty,
          padding: "2px 8px", borderRadius: 6,
          backgroundColor: "var(--secondary)",
          border: "1px solid var(--border)",
          fontSize: 12, fontWeight: 600,
          color: "var(--muted-foreground)",
          whiteSpace: "nowrap",
        }}>+{overflow} more</span>
      )}
    </div>
  );
}

function fmtDateTime(input: number | string): string {
  const d = new Date(input);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/** Precise timestamp with seconds + milliseconds, e.g. "18 Jun 2026 · 20:28:03.001". */
function fmtDateTimeMs(input: number | string): string {
  const d = new Date(input);
  const ms = String(d.getMilliseconds()).padStart(3, "0");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    + "." + ms;
}

/* =====================================================================
   BRIDGE PAGE — 3-column shell:
     [80px icon rail] · [~25% side panel: History | Config] · [~75% QR]
   The QR + transmit controls live in the always-visible main column.
   ===================================================================== */
type Panel = "history" | "sitreps" | "config" | "profile";

export function BridgePage() {
  const [, force] = useState(0);
  const [panel, setPanel] = useState<Panel>("history");
  // Sender Profiles live at page level so the config panel's testing/live flow
  // drives the main QR area. Exactly one preset is "Live" at a time.
  const [senders, setSenders] = useState<QrSender[]>(SEED_SENDERS);
  // Which preset is being tested (null = not testing). Drives the TEST QR.
  const [testingId, setTestingId] = useState<string | null>(null);
  useEffect(() => subscribeVisualSitrep(() => force((v) => v + 1)), []);

  // Fullscreen — the whole browser goes fullscreen on Start Testing / Go Live
  // and via the manual toggle. Tracked so the toggle icon reflects state.
  const [isFs, setIsFs] = useState(false);
  useEffect(() => {
    const h = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);
  const enterFullscreen = () => { document.documentElement.requestFullscreen?.().catch(() => {}); };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else enterFullscreen();
  };

  // Real transfers + padded demo rows so the queue / history show a realistic
  // mix of states. Memoised so selection + QR stay stable across re-renders.
  const transfers = React.useMemo(() => {
    const base = getBridgeTransfers().sort((a, b) => b.packagedAtMs - a.packagedAtMs);
    const padded = padHistory(base, 24);
    const variants: BridgeSenderState[] = [
      "Display complete", "Display complete", "Queued",
      "Display complete", "Displaying", "Display complete",
      "Queued", "Display complete", "Ready to display",
      "Display complete", "Ready to display", "Display complete",
    ];
    return padded.map((t, i) =>
      i < base.length ? t : { ...t, senderState: variants[(i - base.length) % variants.length] }
    );
  }, []);

  // Live selection: freshest in-flight transfer, else most recent.
  const live = transfers.find((t) =>
    t.senderState === "Queued" ||
    t.senderState === "Packaging" ||
    t.senderState === "Ready to display" ||
    t.senderState === "Displaying"
  ) ?? transfers[0] ?? null;

  return (
    <div style={{
      display: "flex", flexDirection: "row",
      height: "100vh", minHeight: "100vh",
      backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)",
    }}>
      <IconRail panel={panel} onSelect={setPanel} />

      {/* Side panel — tight */}
      <aside style={{
        flex: "0 0 300px", minWidth: 280, maxWidth: 320,
        height: "100%", overflow: "auto",
        backgroundColor: "var(--card)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
      }}>
        {panel === "history"
          ? <TransferHistoryPanel transfers={transfers} />
          : panel === "sitreps"
          ? <SentSitrepsPanel transfers={transfers} />
          : panel === "profile"
          ? <ProfilePanel />
          : <ConfigurationPanel
              senders={senders}
              setSenders={setSenders}
              testingId={testingId}
              setTestingId={setTestingId}
              enterFullscreen={enterFullscreen}
            />}
      </aside>

      {/* QR main — ~75% */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", backgroundColor: "var(--background)" }}>
        <QrMain
          live={live}
          senders={senders}
          testingId={testingId}
          isFullscreen={isFs}
          onToggleFullscreen={toggleFullscreen}
        />
      </div>
    </div>
  );
}

/** The single preset currently in Live mode (if any). */
function liveSender(senders: QrSender[]): QrSender | null {
  return senders.find((s) => s.mode === "Live") ?? null;
}

/* =====================================================================
   ICON RAIL — tight 52px rail. Only two panels: QR (transfer history)
   and Configuration.
   ===================================================================== */
function IconRail({ panel, onSelect }: {
  panel: Panel;
  onSelect: (p: Panel) => void;
}) {
  const navigate = useNavigate();
  type RailItem = { key: string; label: string; Icon: typeof QrCode; panel: Panel };
  const items: RailItem[] = [
    { key: "history", label: "QR",            Icon: QrCode,       panel: "history" },
    { key: "sitreps", label: "History",       Icon: HistoryIcon,  panel: "sitreps" },
    { key: "config",  label: "Configuration", Icon: SettingsIcon, panel: "config" },
  ];

  const railBtn = (it: RailItem) => {
    const active = panel === it.panel;
    return (
      <button key={it.key} title={it.label}
        onClick={() => onSelect(it.panel)}
        onMouseEnter={(e) => { if (!active) e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
        onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}
        style={{
          width: 36, height: 36, borderRadius: "var(--radius-button)",
          border: "none", cursor: "pointer",
          backgroundColor: active ? "var(--edge-indigo-100)" : "transparent",
          color: active ? "var(--foreground)" : "var(--muted-foreground)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
        <it.Icon size={17} />
      </button>
    );
  };

  return (
    <nav style={{
      width: 52, flexShrink: 0, height: "100%",
      backgroundColor: "var(--card)",
      borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "12px 0",
    }}>
      {/* EDGE brand mark — returns to the suite launcher */}
      <button title="Atmos QR · back to Suite" onClick={() => navigate("/launch")}
        style={{
          width: 36, height: 36, borderRadius: "var(--radius-tag)", padding: 0,
          backgroundColor: "var(--primary)", border: "none",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", flexShrink: 0, marginBottom: 12,
        }}>
        <svg width={21} height={21} viewBox="0 0 25.2427 25.2427" fill="none" preserveAspectRatio="xMidYMid meet">
          <path d="M6.31055 6.31055L0 6.31055L6.31055 0L12.6211 0L12.6211 6.31055L6.31055 12.6211L6.31055 6.31055Z" fill="var(--background)" />
          <path d="M6.31055 18.9319L0 18.9319L6.31055 12.6214L12.6211 12.6214L12.6211 18.9319L6.31055 25.2425L6.31055 18.9319Z" fill="var(--background)" />
          <path d="M18.9319 6.31055L12.6214 6.31055L18.9319 0L25.2425 0L25.2425 6.31055L18.9319 12.6211L18.9319 6.31055Z" fill="var(--background)" />
          <path d="M18.9319 18.9319L12.6214 18.9319L18.9319 12.6214L25.2425 12.6214L25.2425 18.9319L18.9319 25.2425L18.9319 18.9319Z" fill="var(--background)" />
        </svg>
      </button>

      <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
        {items.map(railBtn)}
      </div>

      <div style={{ flex: 1 }} />

      {/* Avatar → opens the profile in the left panel */}
      <button title="Lt. R. Singh · Profile" onClick={() => onSelect("profile")}
        style={{
          width: 32, height: 32, borderRadius: 999, padding: 0,
          backgroundColor: panel === "profile" ? "var(--foreground)" : "var(--secondary)",
          border: "1px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 700,
          color: panel === "profile" ? "var(--background)" : "var(--foreground)",
          cursor: "pointer",
        }}>RS</button>
    </nav>
  );
}

/* In-panel confirmation — a bottom-anchored card confined to the left panel
   (never overlays the QR). Shared by Start Testing + Logout. */
function InPanelConfirm({ icon, title, body, confirmLabel, danger, onConfirm, onCancel }: {
  icon?: React.ReactNode; title: string; body: string; confirmLabel: string;
  danger?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}
      style={{
        position: "absolute", inset: 0, zIndex: 30,
        backgroundColor: "var(--backdrop-modal)",
        display: "flex", alignItems: "flex-end", padding: 12, fontFamily: FG,
      }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: "100%", backgroundColor: "var(--card)",
        borderRadius: "var(--radius-card)", boxShadow: "var(--elevation-xl)",
        border: "1px solid var(--border)", padding: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          {icon}
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>{title}</div>
        </div>
        <div style={{ fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5 }}>{body}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <button onClick={onCancel} style={{ ...ctaBtn("secondary"), flex: 1, justifyContent: "center", height: 40 }}>
            Cancel
          </button>
          <button onClick={onConfirm}
            style={danger
              ? { ...ctaBtn("secondary"), flex: 1, justifyContent: "center", height: 40, color: "var(--destructive)", borderColor: "var(--destructive)" }
              : { ...ctaBtn("primary"), flex: 1, justifyContent: "center", height: 40 }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* Profile panel — operator identity with a logout action pinned at the bottom. */
function ProfilePanel() {
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);
  return (
    <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden", backgroundColor: "var(--card)" }}>
      <div style={{ padding: "16px 16px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)" }}>Profile</div>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{
          border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
          backgroundColor: "var(--card)", boxShadow: "var(--elevation-card)",
          padding: "16px 16px",
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", marginBottom: 4 }}>Details</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {[
              { k: "Name", v: "Lt. R. Singh", code: false },
              { k: "Role", v: "Atmos QR Operator", code: false },
              { k: "Unit", v: "11 ISR Wing", code: false },
              { k: "ID", v: "OP-7741", code: true },
              { k: "Email", v: "r.singh@edge.mil", code: false },
            ].map((r, i, arr) => (
              <div key={r.k} style={{
                padding: "12px 0",
                borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : undefined,
              }}>
                <DetailRow k={r.k} v={r.v} code={r.code} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ padding: 12, borderTop: "1px solid var(--border)" }}>
        <button onClick={() => setConfirmLogout(true)}
          style={{
            width: "100%", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
            height: 40, borderRadius: "var(--radius-button)",
            border: "1px solid var(--border)", backgroundColor: "var(--card)",
            color: "var(--destructive)", cursor: "pointer",
            fontFamily: FG, fontSize: 14, fontWeight: 600,
          }}>
          <LogOut size={15} /> Logout
        </button>
      </div>

      {confirmLogout && (
        <InPanelConfirm
          icon={<LogOut size={16} color="var(--destructive)" />}
          title="Logout?"
          body="Are you sure you want to logout?"
          confirmLabel="Logout"
          danger
          onConfirm={() => navigate("/launch")}
          onCancel={() => setConfirmLogout(false)}
        />
      )}
    </div>
  );
}

/* =====================================================================
   QR MAIN — the always-visible hero column (~75%).
   ===================================================================== */
function QrMain({ live, senders, testingId, isFullscreen, onToggleFullscreen }: {
  live: ReturnType<typeof getBridgeTransfers>[number] | null;
  senders: QrSender[];
  testingId: string | null;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  const testing = testingId ? senders.find((s) => s.id === testingId) ?? null : null;
  const active = liveSender(senders);

  const FsToggle = (
    <button onClick={onToggleFullscreen}
      title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
      style={{
        position: "absolute", top: 16, right: 16, zIndex: 5,
        width: 36, height: 36, borderRadius: "var(--radius-button)",
        border: "1px solid var(--border)", backgroundColor: "var(--card)",
        color: "var(--foreground)", cursor: "pointer",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
      }}>
      {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
    </button>
  );

  if (!live && !testing) {
    return (
      <main style={{
        position: "relative", flex: 1, height: "100%",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: 20, backgroundColor: "var(--background)", padding: 24,
      }}>
        {FsToggle}
        <EmptyQR />
        <div style={{ textAlign: "center", maxWidth: 460 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)" }}>No Active Transmission</div>
          <div style={{ marginTop: 8, fontSize: 14, color: "var(--muted-foreground)", lineHeight: 1.5 }}>
            Select a sender preset and Go Live, or the next transfer-eligible Visual SITREP from Atmos Eye will appear here automatically.
          </div>
        </div>
      </main>
    );
  }

  // Big QR sizing — the hero of the screen.
  const QR_W = "min(1100px, 96vh, 100%)";
  // Test mode tints the QR light red (distinct from the green Live state).
  const testRed = "#dc2626";
  const testTint = "#fde7e7";
  const dot = testing ? testRed : "#10b981";
  const statusText = testing ? "Testing" : "Live";
  const statusName = testing ? testing.name : (active ? active.name : "");

  return (
    <main style={{
      position: "relative", flex: 1, height: "100%", overflow: "auto",
      // Test mode washes the whole stage a faint red so it's unmistakable from Live.
      backgroundColor: testing ? "#fdf2f2" : "var(--background)",
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: "20px 20px",
    }}>
      {FsToggle}
      <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {/* Status tag — sits above the QR (no sender name). */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          padding: "6px 14px", borderRadius: 999,
          backgroundColor: testing ? testTint : "#fff",
          border: `2px solid ${dot}`, boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          fontFamily: FG,
        }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: dot }} />
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.5, color: dot, textTransform: "uppercase" }}>{statusText}</span>
        </div>
        <div style={{
          backgroundColor: testing ? testTint : "#fff",
          padding: 16, borderRadius: "var(--radius-card)",
          boxShadow: "0 8px 30px rgba(0,0,0,0.16)",
          border: testing ? `2px solid ${testRed}` : undefined,
          width: QR_W,
        }}>
          <FakeQR seed={(testing ?? live!).id} bg={testing ? testTint : "#fff"} />
        </div>
      </div>
    </main>
  );
}

/* =====================================================================
   TRANSFER HISTORY — frame-level table (each row = one optical frame)
   ===================================================================== */
/** Max frames shown in the Transfer History list. */
const MAX_FRAMES = 12;

interface TransferFrameRow {
  id: string;
  sitrepIds: string[];
  frameIndex: number;   // this frame's position within its transfer
  frameTotal: number;   // total frames in the transfer
  displayAtMs: number;
  bytes: number;
  status: "Active" | "Queued" | "Completed";
}

/** Compact relative time for the transfer-history rows ("Now", "11m ago", …). */
function relTime(ms: number): string {
  const m = Math.round((Date.now() - ms) / 60_000);
  if (m < 1) return "Now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

/** Build a deterministic synthetic frame log. Each frame carries 1–10
 *  SITREP ids (drawn from the real transfers where available). */
function buildFrameRows(transfers: ReturnType<typeof getBridgeTransfers>): TransferFrameRow[] {
  // Pool of SITREP ids — prefer the real source ids, else synthesize.
  const pool = transfers.length
    ? transfers.map((t) => t.visualSitrep.sourceReportId)
    : Array.from({ length: 24 }, (_, i) => `SIT-${String(i + 1).padStart(2, "0")}`);
  const FRAMES = 18;
  const STATUSES: TransferFrameRow["status"][] = ["Active", "Queued", "Completed"];
  const base = Date.now();
  return Array.from({ length: FRAMES }, (_, i) => {
    const rng = mulberry32(0x9e37 + i * 2654435761);
    const count = 1 + Math.floor(rng() * 10); // 1–10 SITREPs per frame
    const ids: string[] = [];
    for (let k = 0; k < count; k++) {
      ids.push(pool[(i * 7 + k * 3 + Math.floor(rng() * pool.length)) % pool.length]);
    }
    const frameTotal = 2 + Math.floor(rng() * 9);            // 2–10 frames
    // Exactly one transfer is Active (currently transmitting); the rest are
    // Queued (not started → 0/total) or Completed (done → total/total).
    const status: TransferFrameRow["status"] =
      i === 0 ? "Active" : i < 9 ? "Queued" : "Completed";
    const frameIndex =
      status === "Queued"   ? 0
      : status === "Completed" ? frameTotal
      : 1 + Math.floor(rng() * (frameTotal - 1));            // Active → partial 1..total-1
    return {
      id: `FRM-${String(i + 1).padStart(4, "0")}`,
      sitrepIds: ids,
      frameIndex, frameTotal,
      displayAtMs: base - i * 11 * 60_000,
      bytes: 200 + Math.floor(rng() * 801),   // ≤ 1000 B
      status,
    };
  });
}

function frameStatusBadge(s: TransferFrameRow["status"]): { label: string; family: BadgeColorFamily } {
  return s === "Active"    ? { label: "Active", family: "success" }
    :    s === "Completed" ? { label: "Completed", family: "info" }
    :                        { label: "Queued", family: "warning" };
}

/* Right-side Transfer History — each row is a frame; clicking a row expands
   to show ONLY the five frame params. Replaces the old SITREP-history panel. */
function TransferHistoryPanel({ transfers }: { transfers: ReturnType<typeof getBridgeTransfers> }) {
  // Ordered Queued → Active → Completed, capped to the most recent MAX_FRAMES.
  const all = React.useMemo(() => {
    const rank: Record<TransferFrameRow["status"], number> = { Queued: 0, Active: 1, Completed: 2 };
    return [...buildFrameRows(transfers)]
      .sort((a, b) => rank[a.status] - rank[b.status])
      .slice(0, MAX_FRAMES);
  }, [transfers]);
  const [filter, setFilter] = useState<"all" | TransferFrameRow["status"]>("all");
  const [openId, setOpenId] = useState<string | null>(all[0]?.id ?? null);
  const [sitrepView, setSitrepView] = useState<{ id: string; sentMs: number; frameId: string } | null>(null);
  const rows = filter === "all" ? all : all.filter((r) => r.status === filter);

  if (sitrepView) {
    return <SitrepDetailView id={sitrepView.id} sentMs={sitrepView.sentMs} frameId={sitrepView.frameId} onBack={() => setSitrepView(null)} />;
  }
  const count = (s: TransferFrameRow["status"]) => all.filter((r) => r.status === s).length;
  const chips: Array<{ id: "all" | TransferFrameRow["status"]; label: string; count: number }> = [
    { id: "all",       label: "All",       count: all.length },
    { id: "Queued",    label: "Queued",    count: count("Queued") },
    { id: "Active",    label: "Active",    count: count("Active") },
    { id: "Completed", label: "Completed", count: count("Completed") },
  ];
  return (
    <div style={{
      flex: 1, minHeight: 0,
      backgroundColor: "var(--card)", display: "flex", flexDirection: "column",
      overflow: "hidden",
    }}>
      <div style={{ padding: "16px 16px", borderBottom: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)" }}>
          Transfer History · {all.length}
        </div>
        <EdgeSelect
          value={filter}
          onChange={(v) => setFilter(v as "all" | TransferFrameRow["status"])}
          options={chips.map((c) => ({ label: c.label, value: c.id, count: c.count }))}
        />
      </div>
      <div style={{ flex: 1, overflow: "auto" }}>
        {rows.length === 0 && (
          <div style={{ padding: 24, textAlign: "center", color: "var(--muted-foreground)", fontSize: 12 }}>No frames.</div>
        )}
        {rows.map((r) => {
          const open = openId === r.id;
          return (
            <div key={r.id} style={{ borderBottom: "1px solid var(--border)" }}>
              <button onClick={() => setOpenId(open ? null : r.id)}
                style={{
                  width: "100%", display: "flex", alignItems: "flex-start", gap: 8,
                  padding: "16px 16px", border: "none", cursor: "pointer", fontFamily: FG,
                  textAlign: "left", backgroundColor: open ? "var(--secondary)" : "transparent",
                }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...codeSty, fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{r.id}</div>
                  <div style={{
                    fontSize: 12, color: "var(--muted-foreground)", marginTop: 4,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {relTime(r.displayAtMs)}
                  </div>
                </div>
                <span style={{ marginLeft: "auto", flexShrink: 0 }}>
                  <BadgeListCell items={[frameStatusBadge(r.status)]} />
                </span>
              </button>
              {open && (
                <div style={{ padding: "8px 16px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
                  <DetailRow k="Frame ID"     v={r.id} code />
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, lineHeight: 1.4 }}>
                    <span style={{ color: "var(--muted-foreground)" }}>SITREP List</span>
                    <SitrepChips ids={r.sitrepIds} max={6} onSelect={(id) => setSitrepView({ id, sentMs: r.displayAtMs, frameId: r.id })} />
                  </div>
                  <DetailRow k="Display Time" v={fmtDateTimeMs(r.displayAtMs)} />
                  <DetailRow k="Data Size"    v={`${r.bytes.toLocaleString("en-US")} B`} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


/** Deterministic per-SITREP payload size (≤ 1000 B). */
function sitrepBytes(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  return 120 + (Math.abs(h) % 881); // 120–1000 B
}
/** Deterministic number of optical frames a SITREP spans (1–10). */
function sitrepFrames(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i) * 7) | 0;
  return 1 + (Math.abs(h) % 10);
}
/** Deterministic frame IDs a SITREP spans (e.g. "FR24A12"). */
function sitrepFrameIds(id: string): string[] {
  const n = sitrepFrames(id);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    let h = 0;
    const s = `${id}#${i}`;
    for (let j = 0; j < s.length; j++) h = ((h << 5) - h + s.charCodeAt(j)) | 0;
    out.push("FR" + Math.abs(h).toString(36).toUpperCase().slice(0, 5).padStart(5, "0"));
  }
  return out;
}
/** Deterministic frame-capture window for a SITREP. */
function sitrepWindow(id: string, sentMs: number): { start: number; end: number } {
  return { start: sentMs, end: sentMs + sitrepFrames(id) };
}

/* SITREP detail — the same expanded view, opened by clicking a SITREP id
   (a chip in a frame's SITREP list, or a row in the History tab). */
function SitrepDetailView({ id, sentMs, frameId, onBack }: {
  id: string; sentMs: number; frameId?: string; onBack: () => void;
}) {
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden", backgroundColor: "var(--card)" }}>
      <div style={{
        padding: "12px 12px 12px 8px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <button onClick={onBack} title="Back to frame"
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--secondary)")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          style={{
            width: 32, height: 32, borderRadius: "var(--radius-button)",
            border: "none", backgroundColor: "transparent", cursor: "pointer",
            color: "var(--foreground)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
          <ChevronLeft size={18} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...codeSty, fontSize: 13, fontWeight: 600, color: "var(--foreground)",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{id}</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>{fmtDateTime(sentMs)}</div>
        </div>
        <span style={{ marginLeft: "auto", flexShrink: 0 }}>
          <BadgeListCell items={[{ label: SITREP_TYPE, family: "indigo" }]} />
        </span>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <DetailRow k="Type"            v={SITREP_TYPE} />
        <DetailRow k="Frame Start Time" v={fmtDateTimeMs(sitrepWindow(id, sentMs).start)} />
        <DetailRow k="Frame End Time"   v={fmtDateTimeMs(sitrepWindow(id, sentMs).end)} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, lineHeight: 1.4 }}>
          <span style={{ color: "var(--muted-foreground)" }}>Frame List</span>
          <SitrepChips ids={sitrepFrameIds(id)} max={8} />
        </div>
        <DetailRow k="Data Size"     v={`${sitrepBytes(id).toLocaleString("en-US")} B`} />
      </div>
    </div>
  );
}

/* =====================================================================
   SENT SITREPS — "History" tab. List of sent SITREPs only, with a
   last-X-days filter and CSV export. Type is fixed to "UAS Report".
   ===================================================================== */
const SITREP_TYPE = "UAS Report";

function SentSitrepsPanel({ transfers }: { transfers: ReturnType<typeof getBridgeTransfers> }) {
  const [days, setDays] = useState<number>(7);
  const [openId, setOpenId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const sitreps = React.useMemo(() => {
    const map = new Map<string, { id: string; sentMs: number }>();
    transfers.forEach((t) => {
      const id = t.visualSitrep?.sourceReportId ?? t.id;
      const prev = map.get(id);
      if (!prev || t.packagedAtMs > prev.sentMs) map.set(id, { id, sentMs: t.packagedAtMs });
    });
    return [...map.values()].sort((a, b) => b.sentMs - a.sentMs);
  }, [transfers]);

  const cutoff = days > 0 ? Date.now() - days * 86_400_000 : 0;
  const rows = sitreps.filter((s) => s.sentMs >= cutoff);

  const exportFor = (value: string) => {
    let cutoff = 0;
    if (value === "today") { const d = new Date(); d.setHours(0, 0, 0, 0); cutoff = d.getTime(); }
    else cutoff = Date.now() - Number(value) * 86_400_000;
    const subset = sitreps.filter((s) => s.sentMs >= cutoff);
    const header = "SITREP ID,Type,Sent At\n";
    const body = subset.map((r) => `${r.id},${SITREP_TYPE},"${fmtDateTime(r.sentMs)}"`).join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `sitrep-history-${value}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    setExportOpen(false);
  };

  const DAY_OPTS = [
    { label: "Last 7 Days", value: "7" },
    { label: "Last 30 Days", value: "30" },
    { label: "Last 90 Days", value: "90" },
    { label: "All Time", value: "0" },
  ];
  const EXPORT_OPTS = [
    { label: "Today", value: "today" },
    { label: "Last 7 Days", value: "7" },
    { label: "Last 30 Days", value: "30" },
    { label: "1 Year", value: "365" },
  ];

  return (
    <div style={{ flex: 1, minHeight: 0, backgroundColor: "var(--card)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "16px 16px", borderBottom: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)" }}>
          History · {rows.length}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <EdgeSelect value={String(days)} onChange={(v) => setDays(Number(v))} options={DAY_OPTS} />
          </div>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <button onClick={() => setExportOpen((o) => !o)} title="Export"
              style={{
                width: 44, height: 44, borderRadius: "var(--radius-button)",
                border: "1px solid var(--border)", backgroundColor: exportOpen ? "var(--secondary)" : "var(--card)",
                color: "var(--foreground)", cursor: "pointer",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
              }}>
              <Download size={16} />
            </button>
            {exportOpen && (
              <>
                <div onClick={() => setExportOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
                <div style={{
                  position: "absolute", top: 48, right: 0, zIndex: 41,
                  minWidth: 168, backgroundColor: "var(--card)",
                  border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
                  boxShadow: "var(--elevation-xl)", overflow: "hidden", fontFamily: FG,
                  padding: 4,
                }}>
                  {EXPORT_OPTS.map((o) => (
                    <button key={o.value} onClick={() => exportFor(o.value)}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--secondary)")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                      style={{
                        width: "100%", textAlign: "left", padding: "8px 12px",
                        border: "none", backgroundColor: "transparent", borderRadius: "var(--radius-button)",
                        cursor: "pointer", fontFamily: FG, fontSize: 14, fontWeight: 500, color: "var(--foreground)",
                      }}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div style={{ flex: 1, overflow: "auto" }}>
        {rows.length === 0 ? (
          <div style={{ padding: "40px 24px", textAlign: "center", color: "var(--muted-foreground)", fontSize: 12 }}>
            No SITREPs sent in this period.
          </div>
        ) : rows.map((r) => {
          const open = openId === r.id;
          return (
            <div key={r.id} style={{ borderBottom: "1px solid var(--border)" }}>
              <button onClick={() => setOpenId(open ? null : r.id)}
                onMouseEnter={(e) => { if (!open) e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
                onMouseLeave={(e) => { if (!open) e.currentTarget.style.backgroundColor = "transparent"; }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 8,
                  padding: "16px 16px", border: "none",
                  backgroundColor: open ? "var(--secondary)" : "transparent",
                  cursor: "pointer", fontFamily: FG, textAlign: "left",
                }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...codeSty, fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{r.id}</div>
                  <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>{fmtDateTime(r.sentMs)}</div>
                </div>
                <span style={{ marginLeft: "auto", flexShrink: 0 }}>
                  <BadgeListCell items={[{ label: SITREP_TYPE, family: "indigo" }]} />
                </span>
              </button>
              {open && (
                <div style={{ padding: "4px 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
                  <DetailRow k="Type"             v={SITREP_TYPE} />
                  <DetailRow k="Frame Start Time" v={fmtDateTimeMs(sitrepWindow(r.id, r.sentMs).start)} />
                  <DetailRow k="Frame End Time"   v={fmtDateTimeMs(sitrepWindow(r.id, r.sentMs).end)} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, lineHeight: 1.4 }}>
                    <span style={{ color: "var(--muted-foreground)" }}>Frame List</span>
                    <SitrepChips ids={sitrepFrameIds(r.id)} max={8} />
                  </div>
                  <DetailRow k="Data Size"        v={`${sitrepBytes(r.id).toLocaleString("en-US")} B`} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EmptyQR() {
  return (
    <div style={{
      width: "min(420px, 56vh)", aspectRatio: "1 / 1",
      borderRadius: "var(--radius-card)", border: "2px dashed var(--border)",
      backgroundColor: "var(--card)",
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "var(--muted-foreground)",
    }}>
      <QrCode size={80} strokeWidth={1} />
    </div>
  );
}

function DetailRow({ k, v, code }: { k: string; v: string; code?: boolean }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", gap: 12,
      fontSize: 12, lineHeight: 1.4,
    }}>
      <span style={{ color: "var(--muted-foreground)", flexShrink: 0 }}>{k}</span>
      <span style={{
        color: "var(--foreground)", fontWeight: 500,
        fontFamily: FG,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: code ? 0.2 : undefined,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        maxWidth: "60%", textAlign: "right",
      }}>{v}</span>
    </div>
  );
}

function padHistory(items: ReturnType<typeof getBridgeTransfers>, target: number): ReturnType<typeof getBridgeTransfers> {
  if (items.length >= target || items.length === 0) return items;
  const out = [...items];
  let i = 1;
  while (out.length < target) {
    const template = items[i % items.length];
    out.push({
      ...template,
      id: `${template.id}-${i.toString().padStart(2, "0")}`,
      packagedAtMs: template.packagedAtMs - i * 47 * 60_000,
    });
    i++;
  }
  return out;
}

/* =====================================================================
   CONFIGURATION PANEL — fits the narrow ~380px side column.
   List of senders → in-panel sender detail (with the TESTING flow).
   ===================================================================== */
type SenderMode = "Draft" | "Testing" | "Live";

interface QrSender {
  id: string;
  name: string;
  description: string;
  fps: number;
  bytesPerFrame: number;
  redundancyPct: number;
  loopMinutes: number;
  mode: SenderMode;
}

const SEED_SENDERS: QrSender[] = [
  { id: "SND-01", name: "Adampur_Display123", description: "Primary 4K transmit panel", fps: 12, bytesPerFrame: 1840, redundancyPct: 60,  loopMinutes: 15, mode: "Live" },
  { id: "SND-02", name: "Pathankot_Display204", description: "Ruggedised field tablet",   fps: 8,  bytesPerFrame: 1280, redundancyPct: 90,  loopMinutes: 30, mode: "Draft" },
  { id: "SND-03", name: "Jalandhar_Display087", description: "Cold-standby sender",       fps: 10, bytesPerFrame: 1600, redundancyPct: 40,  loopMinutes: 20, mode: "Draft" },
];

function ConfigurationPanel({ senders, setSenders, testingId, setTestingId, enterFullscreen }: {
  senders: QrSender[];
  setSenders: React.Dispatch<React.SetStateAction<QrSender[]>>;
  testingId: string | null;
  setTestingId: (id: string | null) => void;
  enterFullscreen: () => void;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [editSender, setEditSender] = useState<QrSender | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmTest, setConfirmTest] = useState<QrSender | null>(null);
  const [postEdit, setPostEdit] = useState<QrSender | null>(null);
  const [liveCountdown, setLiveCountdown] = useState<number | null>(null);
  const selected = senders.find((s) => s.id === selectedId) ?? null;

  // Presets behave like modes: exactly one is active. Selecting one promotes it
  // to active and drops the rest; any in-progress test is cleared.
  const setActive = (id: string) => {
    setSenders((ss) => ss.map((s) => ({ ...s, mode: s.id === id ? "Live" : "Draft" })));
    setTestingId(null);
  };
  // Go Live runs a 3 · 2 · 1 countdown, then activates + goes fullscreen.
  const goLive = (id: string) => {
    let n = 3;
    setLiveCountdown(n);
    const tick = () => {
      n -= 1;
      if (n <= 0) { setLiveCountdown(null); setActive(id); enterFullscreen(); }
      else { setLiveCountdown(n); setTimeout(tick, 850); }
    };
    setTimeout(tick, 850);
  };
  const startTesting = (s: QrSender) => { setTestingId(s.id); enterFullscreen(); };

  // "Add Profile" / "Edit Profile" open an in-panel form (no overlay).
  if (addOpen || editSender) {
    return (
      <AddPresetForm
        existingCount={senders.length}
        initial={editSender ?? undefined}
        onBack={() => { setAddOpen(false); setEditSender(null); }}
        onComplete={(s) => {
          const wasEdit = !!editSender;
          const wasActive = wasEdit && editSender!.mode === "Live";
          setSenders((ss) => wasEdit ? ss.map((x) => x.id === s.id ? s : x) : [...ss, s]);
          setAddOpen(false); setEditSender(null);
          if (wasEdit) setSelectedId(s.id);
          // Editing the LIVE sender → prompt to Test the new settings before going live.
          if (wasActive) setPostEdit(s);
        }}
      />
    );
  }

  // Detail panel — opened by clicking a preset row. Selecting (activating) the
  // preset, editing, and the test flow all live here.
  if (selected) {
    return (
      <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <SenderDetailSubview
          sender={selected}
          isActive={selected.mode === "Live"}
          isTesting={testingId === selected.id}
          onBack={() => setSelectedId(null)}
          onActivate={() => goLive(selected.id)}
          onEdit={() => setEditSender(selected)}
        />
        {/* Edited the live sender → prompt to Test the new settings first. */}
        {postEdit && postEdit.id === selected.id && (
          <InPanelConfirm
            icon={<AlertTriangle size={16} color="var(--badge-warning-text)" />}
            title="Changes saved"
            body={`You've updated the live sender "${postEdit.name}". Test the new settings, then go live manually.`}
            confirmLabel="Test"
            onConfirm={() => { startTesting(postEdit); setPostEdit(null); }}
            onCancel={() => setPostEdit(null)}
          />
        )}
        {/* Testing the new settings → prompt to Go Live (runs the 3·2·1 screen). */}
        {testingId === selected.id && !postEdit && liveCountdown == null && (
          <InPanelConfirm
            icon={<Play size={16} color="var(--badge-error-text, #b42318)" />}
            title="Testing"
            body={`"${selected.name}" is in test mode. When the new settings look right, go live.`}
            confirmLabel="Go Live"
            onConfirm={() => goLive(selected.id)}
            onCancel={() => setTestingId(null)}
          />
        )}
        {liveCountdown != null && <LiveCountdown n={liveCountdown} />}
      </div>
    );
  }

  return (
    <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{
        padding: "16px 16px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <div style={{ flex: 1, fontSize: 16, fontWeight: 600, color: "var(--foreground)" }}>
          Sender Profiles · {senders.length}
        </div>
        <button onClick={() => setAddOpen(true)} style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "8px 12px", borderRadius: "var(--radius-button)",
          backgroundColor: "var(--primary)", color: "var(--primary-foreground)",
          border: "none", cursor: "pointer", fontFamily: FG, fontSize: 12, fontWeight: 700,
        }}>
          <Plus size={12} /> Add Profile
        </button>
      </div>

      {/* Preset list — click a row to open its detail panel, where you select
          (activate) it and run the test. Only the active one carries a tag. */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {senders.map((s) => {
          const active = s.mode === "Live";
          return (
            <button key={s.id} onClick={() => setSelectedId(s.id)}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.backgroundColor = "var(--secondary)"; }}
              onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 8,
                padding: "16px 16px", border: "none", borderBottom: "1px solid var(--border)",
                backgroundColor: active ? "var(--secondary)" : "transparent",
                cursor: "pointer", fontFamily: FG, textAlign: "left",
              }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>
                  {s.fps} fps · {s.loopMinutes}m loop
                </div>
              </div>
              {active && <BadgeListCell items={[{ label: "Active", family: "success" }]} />}
              <ChevronRight size={16} color="var(--muted-foreground)" style={{ flexShrink: 0 }} />
            </button>
          );
        })}
      </div>

      {/* Footer — test the active preset (main area shows the test QR); once
          testing, the button promotes the tested preset to live. */}
      {(() => {
        const target = senders.find((s) => s.id === testingId)
          ?? liveSender(senders) ?? senders[0] ?? null;
        if (!target) return null;
        return (
          <div style={{ padding: 12, borderTop: "1px solid var(--border)" }}>
            {testingId ? (
              <button onClick={() => goLive(target.id)}
                style={{ ...ctaBtn("primary"), width: "100%", justifyContent: "center" }}>
                <Power size={13} /> Go Live
              </button>
            ) : (
              <button onClick={() => setConfirmTest(target)}
                style={{ ...ctaBtn("primary"), width: "100%", justifyContent: "center" }}>
                <Play size={13} /> Start Testing
              </button>
            )}
          </div>
        );
      })()}

      {/* Start Testing confirmation — confined to the left panel; never overlays the QR. */}
      {confirmTest && (
        <InPanelConfirm
          icon={<AlertTriangle size={16} color="var(--badge-warning-text)" />}
          title="Start Testing?"
          body={`Entering test mode for "${confirmTest.name}" will pause the current live transmission until you go live again.`}
          confirmLabel="Start Testing"
          onConfirm={() => { startTesting(confirmTest); setConfirmTest(null); }}
          onCancel={() => setConfirmTest(null)}
        />
      )}
      {liveCountdown != null && <LiveCountdown n={liveCountdown} />}
    </div>
  );
}

/* Full-screen "Going live in 3 · 2 · 1" countdown shown before activation. */
function LiveCountdown({ n }: { n: number }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 14,
      backgroundColor: "rgba(8,12,18,0.88)", backdropFilter: "blur(4px)", fontFamily: FG,
    }}>
      <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: "#22C55E", textTransform: "uppercase" }}>Going Live</div>
      <div key={n} style={{
        fontSize: 128, fontWeight: 800, color: "#fff", lineHeight: 1, fontVariantNumeric: "tabular-nums",
        animation: "qrCountPop 850ms ease-out",
      }}>{n}</div>
      <style>{"@keyframes qrCountPop{0%{transform:scale(1.5);opacity:0}25%{transform:scale(1);opacity:1}100%{transform:scale(0.85);opacity:0.5}}"}</style>
    </div>
  );
}

/* Preset detail — read-only settings of a SAVED preset, plus the
   "Use This Preset" selection. (Settings are only editable when adding.) */
function SenderDetailSubview({ sender, isActive, isTesting, onBack, onActivate, onEdit }: {
  sender: QrSender;
  isActive: boolean;
  isTesting: boolean;
  onBack: () => void;
  onActivate: () => void;
  onEdit: () => void;
}) {
  // While testing (even the already-live sender), the primary CTA becomes a
  // manual "Go Live" so the operator confirms the new settings before they ship.
  const canGoLive = isTesting || !isActive;
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Back header */}
      <div style={{
        padding: "12px 12px 12px 8px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <button onClick={onBack} title="Back to profiles"
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--secondary)")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          style={{
            width: 32, height: 32, borderRadius: "var(--radius-button)",
            border: "none", backgroundColor: "transparent", cursor: "pointer",
            color: "var(--foreground)", display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
          <ChevronLeft size={18} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sender.name}</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>Sender Profile</div>
        </div>
        {isActive && <BadgeListCell items={[{ label: "Active", family: "success" }]} />}
      </div>

      {/* Body — instruction box on top, then a Settings card (mirrors the Add Profile form). */}
      <div style={{ flex: 1, overflow: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{
          border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
          backgroundColor: "var(--secondary)", padding: "12px 14px",
          fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5,
        }}>
          Receiver verification runs on Atmos Bridge (army side).
        </div>

        <div style={{
          border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
          backgroundColor: "var(--card)", boxShadow: "var(--elevation-card)",
          padding: "16px 16px",
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", marginBottom: 4 }}>Settings</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {[
              { k: "Frames Per Second", v: `${sender.fps} fps` },
              { k: "Size Per Frame", v: `${sender.bytesPerFrame.toLocaleString("en-US")} B` },
              { k: "Redundancy", v: `${sender.redundancyPct}%` },
              { k: "Loop Time", v: `${sender.loopMinutes} min` },
            ].map((r, i, arr) => (
              <div key={r.k} style={{
                padding: "12px 0",
                borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : undefined,
              }}>
                <DetailRow k={r.k} v={r.v} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer — Edit + Activate. Activate is disabled once the profile is live. */}
      <div style={{ padding: 12, borderTop: "1px solid var(--border)", display: "flex", gap: 8 }}>
        <button onClick={onEdit}
          style={{ ...ctaBtn("secondary"), flex: 1, justifyContent: "center" }}>
          <Pencil size={13} /> Edit
        </button>
        <button onClick={() => canGoLive && onActivate()} disabled={!canGoLive}
          style={{
            ...ctaBtn("primary"), flex: 1, justifyContent: "center",
            opacity: canGoLive ? 1 : 0.5, cursor: canGoLive ? "pointer" : "not-allowed",
          }}>
          {isTesting ? <><Power size={13} /> Go Live</>
            : isActive ? <><Check size={14} /> Activated</>
            : <><Power size={13} /> Activate</>}
        </button>
      </div>
    </div>
  );
}

/* Slider — track + filled segment + circular thumb with a floating value chip.
   A transparent native range sits on top for dragging/keyboard. */
/* Small info (i) affixed to a field label — hover shows a tooltip. Fixed-
   positioned so it isn't clipped by the form's scroll container. */
function InfoTip({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  return (
    <span ref={ref}
      onMouseEnter={() => setRect(ref.current?.getBoundingClientRect() ?? null)}
      onMouseLeave={() => setRect(null)}
      style={{ display: "inline-flex", alignItems: "center", cursor: "help", color: "var(--muted-foreground)" }}>
      <Info size={14} />
      {rect && (
        <span style={{
          position: "fixed", left: rect.left + rect.width / 2, top: rect.top - 8,
          transform: "translate(-50%, -100%)", zIndex: 2000,
          width: 220, padding: "8px 10px", borderRadius: 8,
          backgroundColor: "#101828", color: "#fff", fontSize: 12, fontWeight: 400, lineHeight: 1.4,
          boxShadow: "0 8px 24px rgba(0,0,0,0.25)", fontFamily: FG, pointerEvents: "none",
        }}>{text}</span>
      )}
    </span>
  );
}

function Slider({ label, info, value, min, max, step = 1, onChange, format }: {
  label: string;
  info?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  const pct = max > min ? (value - min) / (max - min) : 0;
  const THUMB = 16;
  // Position so the thumb stays fully inside the track at both extremes.
  const pos = `calc(${pct} * (100% - ${THUMB}px) + ${THUMB / 2}px)`;
  // Editable text box: type a value, slider snaps to it (clamped + stepped).
  const [draft, setDraft] = useState(String(value));
  useEffect(() => { setDraft(String(value)); }, [value]);
  const unit = format(min).replace(/[\d.,\s-]/g, "");
  const commit = () => {
    const n = Number(draft.replace(/,/g, ""));
    if (!isFinite(n)) { setDraft(String(value)); return; }
    const clamped = Math.max(min, Math.min(max, n));
    const snapped = Math.round((clamped - min) / step) * step + min;
    onChange(snapped); setDraft(String(snapped));
  };
  return (
    <div>
      {/* EDGE field label + an editable number box on the right */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "#475467" }}>{label}</span>
          {info && <InfoTip text={info} />}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d.]/g, ""))}
            onBlur={commit}
            onKeyDown={(e) => { if (e.key === "Enter") { e.currentTarget.blur(); } }}
            inputMode="numeric"
            style={{
              width: 64, height: 32, boxSizing: "border-box", textAlign: "right",
              padding: "0 8px", borderRadius: "var(--radius-button)",
              border: "1px solid var(--edge-gray-300)", backgroundColor: "#fff",
              color: "#1d2939", fontFamily: FG, fontSize: 13, fontWeight: 600,
              fontVariantNumeric: "tabular-nums", outline: "none",
            }} />
          {unit && <span style={{ fontSize: 12, fontWeight: 600, color: "#667085", minWidth: 22 }}>{unit}</span>}
        </span>
      </div>
      <div style={{ position: "relative", height: 60, paddingTop: 28 }}>
        {/* value tooltip chip — white, 1px border, shadow, SemiBold 12 */}
        <div style={{
          position: "absolute", top: 0, left: pos, transform: "translateX(-50%)",
          backgroundColor: "#fff", border: "1px solid #EAECF0", borderRadius: 8,
          boxShadow: "0 12px 28px rgba(108,116,137,0.12)",
          padding: "4px 8px", fontSize: 12, fontWeight: 600, lineHeight: "18px", color: "#344054",
          fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", pointerEvents: "none",
        }}>{format(value)}</div>
        {/* track — 8px, Gray/200, rounded 4 */}
        <div style={{ position: "absolute", top: 38, left: 0, right: 0, height: 8, borderRadius: 4, backgroundColor: "#EAECF0" }} />
        {/* filled — black */}
        <div style={{ position: "absolute", top: 38, left: 0, width: pos, height: 8, borderRadius: 4, backgroundColor: "var(--foreground)" }} />
        {/* handle — white, 2px black border, md shadow */}
        <div style={{
          position: "absolute", top: 34, left: pos, transform: "translateX(-50%)",
          width: THUMB, height: THUMB, borderRadius: "50%", backgroundColor: "#fff",
          border: "2px solid var(--foreground)", boxShadow: "0 8px 20px -2px rgba(112,121,143,0.12)", pointerEvents: "none",
        }} />
        {/* native range — transparent, on top, drives interaction */}
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ position: "absolute", top: 34, left: 0, width: "100%", height: THUMB, margin: 0, opacity: 0, cursor: "pointer" }} />
      </div>
    </div>
  );
}

/* One row inside the Add/Edit Profile card — vertical padding + a separator
   under every row except the last. */
function PresetRow({ children, last }: { children: React.ReactNode; last?: boolean }) {
  return (
    <div style={{ padding: "20px 0", borderBottom: last ? "none" : "1px solid #F2F4F7" }}>
      {children}
    </div>
  );
}

/* Field label + input styles — identical to the catalogue/inventory creation forms. */
const presetLabelSty: React.CSSProperties = {
  fontSize: 14, fontWeight: 500, color: "#475467", marginBottom: 8,
};
const presetInputSty: React.CSSProperties = {
  width: "100%", height: 44, boxSizing: "border-box",
  padding: "0 16px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--edge-gray-300)",
  backgroundColor: "#fff", color: "#1d2939",
  boxShadow: "var(--edge-shadow-hairline)",
  fontFamily: FG, fontSize: 14, outline: "none",
};
const presetTextareaSty: React.CSSProperties = {
  ...presetInputSty, height: "auto", minHeight: 76,
  padding: "12px 16px", resize: "vertical", lineHeight: 1.5,
};
function PresetField({ label, info, children }: { label: string; info?: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={{ ...presetLabelSty, display: "flex", alignItems: "center", gap: 6 }}>
        {label}{info && <InfoTip text={info} />}
      </span>
      {children}
    </label>
  );
}

/* In-panel "Add preset" form — opens inside the left panel itself (no overlay).
 * New presets start inactive (Draft); select them in the list to activate. */
function AddPresetForm({ existingCount, initial, onBack, onComplete }: {
  existingCount: number;
  initial?: QrSender;
  onBack: () => void;
  onComplete: (s: QrSender) => void;
}) {
  const isEdit = !!initial;
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [fps, setFps] = useState(initial?.fps ?? 10);
  const [bytesPerFrame, setBytes] = useState(initial?.bytesPerFrame ?? 1600);
  const [redundancyPct, setRedundancy] = useState(initial?.redundancyPct ?? 60);
  const [loopMinutes, setLoop] = useState(initial?.loopMinutes ?? 15);

  const canAdd = name.trim().length > 0;

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Back header */}
      <div style={{
        padding: "12px 12px 12px 8px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <button onClick={onBack} title="Back to profiles"
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--secondary)")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          style={{
            width: 32, height: 32, borderRadius: "var(--radius-button)",
            border: "none", backgroundColor: "transparent", cursor: "pointer",
            color: "var(--foreground)", display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
          <ChevronLeft size={18} />
        </button>
        <div style={{ flex: 1, fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>
          {isEdit ? "Edit Profile" : "Add Profile"}
        </div>
      </div>

      {/* Form body — creation-flow card: white, shadow, separated rows */}
      <div style={{ flex: 1, overflow: "auto", padding: "12px 12px", backgroundColor: "var(--card)" }}>
        <div style={{
          border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
          backgroundColor: "var(--card)", boxShadow: "var(--elevation-card)",
          padding: "8px 16px",
        }}>
          <PresetRow>
            <PresetField label="Name" info="A short display name for this sender preset.">
              <input value={name} onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Adampur_Display123" style={presetInputSty} />
            </PresetField>
          </PresetRow>
          <PresetRow>
            <PresetField label="Description" info="What this preset is and where it's deployed.">
              <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="What this preset is and where it lives" style={presetTextareaSty} />
            </PresetField>
          </PresetRow>
          <PresetRow>
            <Slider label="Frames Per Second" info="How many QR frames the display shows each second. Higher = faster transfer, but needs a steadier read."
              value={fps} min={1} max={20} onChange={setFps} format={(v) => `${v} fps`} />
          </PresetRow>
          <PresetRow>
            <Slider label="Size Per Frame" info="Bytes packed into each QR frame. Larger frames send more per frame but are harder to decode."
              value={bytesPerFrame} min={256} max={4096} step={16} onChange={setBytes} format={(v) => `${v.toLocaleString("en-US")} B`} />
          </PresetRow>
          <PresetRow>
            <Slider label="Redundancy" info="Extra error-correction overhead so frames survive a lossy or distant read."
              value={redundancyPct} min={0} max={200} onChange={setRedundancy} format={(v) => `${v}%`} />
          </PresetRow>
          <PresetRow last>
            <Slider label="Loop Time" info="How long the full transmit loop runs before it repeats from the start."
              value={loopMinutes} min={5} max={60} onChange={setLoop} format={(v) => `${v} min`} />
          </PresetRow>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: 12, borderTop: "1px solid var(--border)" }}>
        <button
          onClick={() => canAdd && onComplete({
            id: initial?.id ?? `SND-${String(existingCount + 1).padStart(2, "0")}`,
            name: name.trim(),
            description: description.trim(),
            fps, bytesPerFrame, redundancyPct, loopMinutes,
            mode: initial?.mode ?? "Draft",
          })}
          disabled={!canAdd}
          style={{
            ...ctaBtn(canAdd ? "primary" : "secondary"), width: "100%", justifyContent: "center",
            opacity: canAdd ? 1 : 0.5, cursor: canAdd ? "pointer" : "not-allowed",
          }}>
          {isEdit ? <><Check size={13} /> Save Changes</> : <><Plus size={13} /> Add Profile</>}
        </button>
      </div>
    </div>
  );
}

/* =====================================================================
   SHARED PRIMITIVES
   ===================================================================== */
function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div style={{
      padding: "60px 32px",
      backgroundColor: "var(--card)",
      border: "1px dashed var(--border)",
      borderRadius: "var(--radius-card)",
      textAlign: "center",
      maxWidth: 600,
    }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>{title}</div>
      <div style={{ marginTop: 8, fontSize: 14, color: "var(--muted-foreground)", lineHeight: 1.5 }}>
        {body}
      </div>
    </div>
  );
}

/* QR look-alike — deterministic 25×25 pattern seeded from the transfer id.
 * `bg` tints the quiet zone / light modules (used to mark the test QR). */
function FakeQR({ seed, bg = "#fff" }: { seed: string; bg?: string }) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
  const rng = mulberry32(Math.abs(h));
  const grid = Array.from({ length: 25 }, () =>
    Array.from({ length: 25 }, () => rng() > 0.5)
  );
  const cell = 12;
  const sz = 25 * cell;
  return (
    <div style={{
      width: "100%", aspectRatio: "1 / 1",
      backgroundColor: bg,
      border: "1px solid var(--border)",
      borderRadius: 2, padding: 10,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <svg viewBox={`0 0 ${sz} ${sz}`} width="100%" height="100%">
        {/* Corner finder patterns */}
        {[[0, 0], [(25 - 7) * cell, 0], [0, (25 - 7) * cell]].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width={7 * cell} height={7 * cell} fill="#000" />
            <rect x={x + cell} y={y + cell} width={5 * cell} height={5 * cell} fill={bg} />
            <rect x={x + 2 * cell} y={y + 2 * cell} width={3 * cell} height={3 * cell} fill="#000" />
          </g>
        ))}
        {/* Data modules */}
        {grid.map((row, y) =>
          row.map((on, x) => {
            // Skip the three finder patterns
            const inFinder =
              (x < 8 && y < 8) ||
              (x >= 17 && y < 8) ||
              (x < 8 && y >= 17);
            if (inFinder || !on) return null;
            return <rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill="#000" />;
          }),
        )}
      </svg>
    </div>
  );
}

/* small deterministic PRNG */
function mulberry32(seed: number) {
  let a = seed;
  return function() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ----- inline styles ----- */
function ctaBtn(kind: "primary" | "secondary"): React.CSSProperties {
  return {
    display: "inline-flex", alignItems: "center", gap: 8,
    padding: "8px 12px", borderRadius: "var(--radius-button)",
    border: kind === "primary" ? "1px solid var(--primary)" : "1px solid var(--border)",
    backgroundColor: kind === "primary" ? "var(--primary)" : "var(--card)",
    color: kind === "primary" ? "var(--primary-foreground)" : "var(--foreground)",
    fontFamily: FG, fontSize: 12, fontWeight: 600, letterSpacing: 0.2,
    cursor: "pointer",
  };
}
