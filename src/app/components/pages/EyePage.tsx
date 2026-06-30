/**
 * EyePage — Atmos Eye field-reporting product (AE-01..AE-13).
 *
 * Responsive mobile-web (no device frame). Field reporters submit
 * sighting reports (SITREPs); reports are packaged for Atmos Bridge
 * and ultimately delivered into Atmos Web Reports.
 *
 * Visual language (per the SITREP mockup):
 *   - Small uppercase section labels
 *   - Huge bold content text (~40-48px Figtree)
 *   - Light-blue horizontal dividers between sections
 *   - Big high-contrast CTAs (full-width or two-up)
 */

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  Wifi, WifiOff, ChevronLeft, Menu, X as XIcon,
  Camera, Mic, MicOff, Image as ImageIcon, RefreshCw,
  User, Bell, MapPin, CheckCircle2, Plus, Trash2,
  Loader2, AlertCircle, ExternalLink, Send,
  Settings as SettingsIcon, HelpCircle, LogOut,
  Aperture, ChevronRight, Clock,
  Volume2, VolumeX, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Square,
} from "lucide-react";
import {
  getSightingReports, submitSightingReport, retrySightingReport,
  enrichSightingReport, subscribeVisualSitrep,
  type SightingReport, type SightingType, type Confidence,
  type MediaAttachment, type SightingReportStatus,
} from "../../data/visual-sitrep";

const FG = "'Figtree', sans-serif";

function fmtDateTime(input: number | string): string {
  const d = new Date(input);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/* =====================================================================
   DESIGN TOKENS — used by every Eye screen
   ===================================================================== */
// Align with Atmos Web: neutral surface palette, black CTA, small radii.
const COLOR = {
  text:          "#101828",       // primary text — matches web's "foreground"
  textMuted:     "#475467",       // matches web "muted-foreground"
  textDim:       "#667085",
  divider:       "#EAECF0",       // neutral hairline used everywhere on web
  border:        "#E4E7EC",
  bg:            "#F9FAFB",       // phone-page background
  bgAlt:         "#F2F4F7",
  cardBg:        "#ffffff",
  primary:       "var(--primary)", // EDGE violet CTA, consistent with web
  primaryFg:     "var(--primary-foreground)",
  accent:        "#2563eb",       // links / informational accent
  danger:        "#dc2626",
  edit:          "#dc2626",
  success:       "#10b981",
  warn:          "#f59e0b",
  pillBgRed:     "#dc262615",
  pillBgGreen:   "#10b98115",
};

const TXT = {
  hero:        20,   // screen titles / hero values (was 40-48)
  content:     16,   // body content
  meta:        13,   // secondary meta
  label:       12,   // small uppercase section labels
};

/* =====================================================================
   STATE MACHINE
   ===================================================================== */
type EyeView =
  | "splash" | "login" | "home" | "camera-report" | "composer" | "media"
  | "details" | "review" | "submitted"
  | "profile" | "settings" | "help" | "sync" | "history"
  | "report-detail";

interface DraftReport {
  id: string;
  eventTimestampMs: number;
  lat: number;
  lng: number;
  locationAccuracyM: number;
  sightingType: SightingType;
  confidence: Confidence;
  countUas?: number;
  movementDirection?: string;
  movementPattern?: "Linear" | "Loitering" | "Erratic";
  altitudeEstimateM?: number;
  distanceEstimateM?: number;
  speedEstimateKmh?: number;
  soundPresent?: boolean;
  visualLightSignature?: string;
  payloadSuspicion?: string;
  freeTextNote?: string;
  media: MediaAttachment[];
}

export function EyePage() {
  const [view, setView] = useState<EyeView>("splash");
  const [authed, setAuthed] = useState(false);
  const [connection, setConnection] = useState<"Online" | "Weak" | "Offline">("Online");
  const [draft, setDraft] = useState<DraftReport | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [confirmRef, setConfirmRef] = useState<string | null>(null);

  // Language preference — single choice, persisted. Used by the capture
  // flow for question text + speech synthesis.
  const [lang, setLangState] = useState<"EN" | "HI">(() => {
    if (typeof window === "undefined") return "EN";
    return (localStorage.getItem("atmos.eye.lang") as "EN" | "HI") ?? "EN";
  });
  const setLang = (l: "EN" | "HI") => {
    setLangState(l);
    try { localStorage.setItem("atmos.eye.lang", l); } catch { /* no-op */ }
  };

  const [, force] = useState(0);
  useEffect(() => subscribeVisualSitrep(() => force((v) => v + 1)), []);

  useEffect(() => {
    if (view !== "splash") return;
    const t = setTimeout(() => setView(authed ? "home" : "login"), 1100);
    return () => clearTimeout(t);
  }, [view, authed]);
  useEffect(() => { if (view !== "submitted") setConfirmRef(null); }, [view]);

  const startNewDraft = () => {
    const d: DraftReport = {
      id: `S${Math.floor(1000 + Math.random() * 9000)}`,
      eventTimestampMs: Date.now(),
      lat: 31.345 + (Math.random() - 0.5) * 0.04,
      lng: 75.572 + (Math.random() - 0.5) * 0.06,
      locationAccuracyM: Math.round(5 + Math.random() * 12),
      sightingType: "Single UAS",
      confidence: "Medium",
      media: [],
    };
    setDraft(d);
    // Live capture opens immediately — no composer/intro between Home CTA and viewfinder.
    setView("camera-report");
  };

  /** Open the live camera SITREP. The first SightingReport record is
   *  pushed immediately so the receiving end gets a live link the moment
   *  the operator starts. Subsequent answers stream in via enrich. */
  const beginLiveReport = (initial: DraftReport) => {
    const r: SightingReport = {
      id: initial.id,
      createdAtMs: Date.now(),
      eventTimestampMs: initial.eventTimestampMs,
      reporterId: "rep-self",
      reporterName: "Sep R. Singh",
      reporterRank: "Sep",
      deviceTimestampSource: "GPS-disciplined NTP",
      connectionStateAtSubmit: connection,
      lat: initial.lat,
      lng: initial.lng,
      locationAccuracyM: initial.locationAccuracyM,
      sightingType: initial.sightingType,
      confidence: initial.confidence,
      media: [],
      status: "Draft",
      submissionAttempts: 0,
      source: "Atmos Eye",
      sourceDiscipline: "HUMINT",
      sourceSubtype: "VISUAL_REPORT",
    };
    submitSightingReport(r);
    setConfirmRef(r.id);
  };

  /** Micro-flow 1: fire the alert immediately with just type + confidence + auto-captured loc/time. */
  const submitAlert = () => {
    if (!draft) return;
    const r: SightingReport = {
      id: draft.id,
      createdAtMs: Date.now(),
      eventTimestampMs: draft.eventTimestampMs,
      reporterId: "rep-self",
      reporterName: "Sep R. Singh",
      reporterRank: "Sep",
      deviceTimestampSource: "GPS-disciplined NTP",
      connectionStateAtSubmit: connection,
      lat: draft.lat,
      lng: draft.lng,
      locationAccuracyM: draft.locationAccuracyM,
      sightingType: draft.sightingType,
      confidence: draft.confidence,
      media: [],
      status: "Draft",
      submissionAttempts: 0,
      source: "Atmos Eye",
      sourceDiscipline: "HUMINT",
      sourceSubtype: "VISUAL_REPORT",
    };
    submitSightingReport(r);
    setConfirmRef(r.id);
    setView("submitted");
    // keep `draft` so micro-flow 2 (Add details) can continue editing the same record.
  };

  /** Micro-flow 2: persist the additional details onto the already-submitted report. */
  const saveEnrichment = () => {
    if (!draft || !confirmRef) return;
    enrichSightingReport(confirmRef, {
      countUas: draft.countUas,
      movementDirection: draft.movementDirection,
      movementPattern: draft.movementPattern,
      altitudeEstimateM: draft.altitudeEstimateM,
      distanceEstimateM: draft.distanceEstimateM,
      speedEstimateKmh: draft.speedEstimateKmh,
      soundPresent: draft.soundPresent,
      visualLightSignature: draft.visualLightSignature,
      payloadSuspicion: draft.payloadSuspicion,
      freeTextNote: draft.freeTextNote,
      media: draft.media,
    });
    setSelectedReportId(confirmRef);
    setDraft(null);
    setView("report-detail");
  };

  return (
    <div style={{
      width: "100%", height: "100%", minHeight: "100vh",
      backgroundColor: COLOR.bg,
      fontFamily: FG, color: COLOR.text,
      display: "flex", justifyContent: "center", alignItems: "center",
      padding: "16px 0",
      overflow: "auto",
    }}>
      {/* Android artboard: 360 × 800 */}
      <div style={{
        width: 360, height: 800,
        maxWidth: "100vw", maxHeight: "100vh",
        display: "flex", flexDirection: "column",
        backgroundColor: COLOR.cardBg,
        borderRadius: 18,
        boxShadow: "0 12px 40px rgba(15,23,42,0.18), 0 0 0 1px rgba(15,23,42,0.06)",
        position: "relative",
        overflow: "hidden",
      }}>
        {view === "splash"        && <SplashScreen />}
        {view === "login"         && <LoginScreen onLogin={() => { setAuthed(true); setView("home"); }} />}
        {view === "home"          && <HomeScreen
                                       connection={connection}
                                       onCreateNew={startNewDraft}
                                       onOpenReport={(id) => { setSelectedReportId(id); setView("report-detail"); }}
                                       onOpenProfile={() => setView("profile")}
                                       onOpenSettings={() => setView("settings")}
                                       onOpenHistory={() => setView("history")}
                                       onOpenHelp={() => setView("help")}
                                       onSignOut={() => { setAuthed(false); setView("splash"); }}
                                       onCycleConnection={() =>
                                         setConnection(connection === "Online" ? "Weak"
                                                       : connection === "Weak" ? "Offline"
                                                       : "Online")}
                                     />}
        {view === "camera-report" && draft && <CameraReportScreen
                                       draft={draft} onChange={setDraft}
                                       connection={connection}
                                       reportId={confirmRef}
                                       lang={lang}
                                       onBegin={beginLiveReport}
                                       onDone={() => { setDraft(null); setConfirmRef(null); setView("home"); }}
                                     />}
        {view === "composer"      && draft && <ComposerScreen
                                       draft={draft} onChange={setDraft}
                                       onBack={() => setView("home")}
                                       onNext={submitAlert}
                                     />}
        {view === "media"         && draft && <MediaScreen
                                       draft={draft} onChange={setDraft}
                                       onBack={() => setView("submitted")}
                                       onNext={() => setView("details")}
                                     />}
        {view === "details"       && draft && <DetailsScreen
                                       draft={draft} onChange={setDraft}
                                       onBack={() => setView("media")}
                                       onNext={() => setView("review")}
                                     />}
        {view === "review"        && draft && <ReviewScreen
                                       draft={draft} connection={connection}
                                       onBack={() => setView("details")}
                                       onEditSection={(s) => setView(s)}
                                       onSubmit={saveEnrichment}
                                     />}
        {view === "submitted"     && confirmRef && <SubmittedScreen
                                       reportId={confirmRef}
                                       onHome={() => { setDraft(null); setView("home"); }}
                                       onAddDetails={() => setView("media")}
                                     />}
        {view === "profile"       && <ProfileScreen onBack={() => setView("home")} onSignOut={() => { setAuthed(false); setView("splash"); }} />}
        {view === "settings"      && <SettingsScreen
                                       onBack={() => setView("home")}
                                       onOpenHistory={() => setView("history")}
                                       lang={lang} onChangeLang={setLang}
                                     />}
        {view === "history"       && <HistoryScreen onBack={() => setView("home")} connection={connection} onOpenReport={(id) => { setSelectedReportId(id); setView("report-detail"); }} />}
        {view === "sync"          && <HistoryScreen onBack={() => setView("home")} connection={connection} onOpenReport={(id) => { setSelectedReportId(id); setView("report-detail"); }} />}
        {view === "help"          && <HelpScreen onBack={() => setView("home")} />}
        {view === "report-detail" && selectedReportId && <ReportDetailScreen
                                       reportId={selectedReportId}
                                       onBack={() => setView("home")}
                                     />}
      </div>
    </div>
  );
}

/* =====================================================================
   SHARED PRIMITIVES — match the SITREP mockup style
   ===================================================================== */

/** Small back-arrow + title header — web-style: title-case, normal size. */
function ScreenHeader({ title, onBack, right }: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "16px 16px",
      borderBottom: `1px solid ${COLOR.divider}`,
      backgroundColor: COLOR.cardBg,
      flexShrink: 0,
    }}>
      {onBack ? (
        <button onClick={onBack} style={{
          width: 28, height: 28, padding: 0,
          border: `1px solid ${COLOR.border}`, borderRadius: 4,
          backgroundColor: COLOR.cardBg, cursor: "pointer",
          color: COLOR.text,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}>
          <ChevronLeft size={16} />
        </button>
      ) : <span style={{ width: 28 }} />}
      <span style={{
        flex: 1, minWidth: 0,
        fontSize: 16, fontWeight: 700, color: COLOR.text,
        letterSpacing: -0.1,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>{title}</span>
      {right ?? <span style={{ width: 28 }} />}
    </div>
  );
}

/** Sectioned content row: small label · value pair (web KV style). */
function BigSection({ label, value, children }: {
  label: string;
  value?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div style={{
      padding: "12px 16px 16px",
      borderBottom: `1px solid ${COLOR.divider}`,
    }}>
      <div style={{
        fontSize: 12, fontWeight: 700,
        color: COLOR.textMuted,
        letterSpacing: 0.4, textTransform: "uppercase",
        marginBottom: 4,
      }}>{label}</div>
      {value != null && (
        <div style={{
          fontSize: TXT.content, fontWeight: 600,
          color: COLOR.text, lineHeight: 1.3,
          wordBreak: "break-word",
        }}>{value}</div>
      )}
      {children}
    </div>
  );
}

function BigButton({
  label, onClick, kind = "primary", icon, fullWidth = true, disabled,
}: {
  label: string;
  onClick?: () => void;
  kind?: "primary" | "danger" | "edit" | "ghost";
  icon?: React.ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
}) {
  const bg =
    kind === "primary" ? COLOR.primary
    : kind === "edit"  ? COLOR.edit
    : kind === "danger" ? COLOR.danger
    : COLOR.cardBg;
  const fg =
    kind === "ghost" ? COLOR.text : COLOR.primaryFg;
  return (
    <button onClick={onClick} disabled={disabled}
      style={{
        flex: fullWidth ? 1 : undefined,
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        height: 44, padding: "0 16px", borderRadius: 8,
        border: kind === "ghost" ? `1px solid ${COLOR.border}` : "none",
        backgroundColor: disabled ? "#94a3b8" : bg,
        color: fg,
        fontFamily: FG, fontSize: 14, fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
      }}>
      {icon}
      {label}
    </button>
  );
}

/** Bottom action row — pinned to the bottom of the card. */
function BottomActionRow({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: 16, display: "flex", gap: 12,
      borderTop: `1px solid ${COLOR.divider}`,
      backgroundColor: COLOR.cardBg,
      flexShrink: 0,
    }}>{children}</div>
  );
}

/** List row — web-style: ID + meta in one block, chevron at right. */
function BigListRow({ id, sub, onClick, accent }: {
  id: string;
  sub: string;
  onClick: () => void;
  accent?: string;
}) {
  return (
    <button onClick={onClick}
      style={{
        position: "relative",
        width: "100%", padding: "16px 16px",
        border: "none",
        borderBottom: `1px solid ${COLOR.divider}`,
        backgroundColor: COLOR.cardBg,
        cursor: "pointer", textAlign: "left",
        fontFamily: FG,
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
      }}>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{
          fontSize: 14, fontWeight: 700, color: COLOR.text,
          letterSpacing: -0.1, lineHeight: 1.2,
          fontFamily: FG,
        }}>{id}</div>
        <div style={{
          fontSize: 12, color: COLOR.textMuted,
          marginTop: 4, fontWeight: 500,
        }}>{sub}</div>
      </div>
      <ChevronRight size={14} color={accent ?? COLOR.textDim} />
    </button>
  );
}

/** Compact body wrapper for screens that have a top header + a vertical scroll. */
function ScreenBody({ children, padBottom = 16 }: { children: React.ReactNode; padBottom?: number }) {
  return (
    <div style={{
      flex: 1, overflow: "auto",
      paddingBottom: padBottom,
      backgroundColor: COLOR.cardBg,
    }}>{children}</div>
  );
}

/* =====================================================================
   AE-01 SPLASH
   ===================================================================== */
function SplashScreen() {
  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      backgroundColor: "#0b0d10", color: "#fff",
    }}>
      <div style={{
        fontSize: 24, fontWeight: 700, letterSpacing: -0.2,
      }}>Atmos Eye</div>
      <div style={{
        fontSize: 12, color: "#94a3b8", marginTop: 8,
        letterSpacing: 0.2,
      }}>Field UAS sighting reporter</div>
      <Loader2 size={22} className="atmos-spin"
        style={{ marginTop: 32, color: "#94a3b8" }} />
      <style>{`
        .atmos-spin { animation: atmos-spin 1s linear infinite; }
        @keyframes atmos-spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

/* =====================================================================
   AE-02 LOGIN
   ===================================================================== */
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [armyId, setArmyId] = useState("");
  const [pin, setPin]       = useState("");
  const submit = () => onLogin();
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") submit();
  };
  return (
    <>
      <ScreenBody>
        <div style={{
          padding: "60px 24px 24px", textAlign: "center",
        }}>
          <div style={{
            fontSize: TXT.hero, fontWeight: 700, color: COLOR.text,
            letterSpacing: -0.2, fontFamily: FG,
          }}>Atmos Eye</div>
          <div style={{
            fontSize: 12, color: COLOR.textMuted, marginTop: 8,
          }}>Field UAS sighting reporter</div>
        </div>
        <BigSection label="Service ID">
          <input value={armyId} onChange={(e) => setArmyId(e.target.value)}
            onKeyDown={onKey} autoFocus style={bigInputStyle} />
        </BigSection>
        <BigSection label="PIN">
          <input value={pin} onChange={(e) => setPin(e.target.value)} type="password"
            onKeyDown={onKey} style={bigInputStyle} />
        </BigSection>
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Sign in" kind="primary" onClick={submit} />
      </BottomActionRow>
    </>
  );
}

const bigInputStyle: React.CSSProperties = {
  width: "100%", height: 44, boxSizing: "border-box",
  padding: "0 16px",
  border: `1px solid ${COLOR.border}`, borderRadius: 8,
  outline: "none", backgroundColor: COLOR.cardBg,
  fontFamily: FG, fontSize: 14, fontWeight: 500,
  color: COLOR.text,
};

/* =====================================================================
   AE-03 HOME
   ===================================================================== */
/* =====================================================================
   AE-03 HOME  ·  SITREP listing — hamburger left, bell right,
                  big "Create new" CTA at the bottom.
   ===================================================================== */
function HomeScreen({
  onCreateNew, onOpenReport,
  onOpenProfile, onOpenSettings, onOpenHistory, onOpenHelp, onSignOut,
}: {
  connection: "Online" | "Weak" | "Offline";
  onCreateNew: () => void;
  onOpenReport: (id: string) => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onOpenHelp: () => void;
  onSignOut: () => void;
  onCycleConnection: () => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const reports = getSightingReports();
  return (
    <>
      {/* Header — hamburger left, bell right */}
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "16px 16px",
        borderBottom: `1px solid ${COLOR.divider}`,
        backgroundColor: COLOR.cardBg,
        flexShrink: 0,
      }}>
        <button onClick={() => setDrawerOpen(true)} title="Menu"
          style={{
            width: 28, height: 28, padding: 0,
            border: `1px solid ${COLOR.border}`, borderRadius: 4,
            backgroundColor: COLOR.cardBg, cursor: "pointer", color: COLOR.text,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          <Menu size={16} />
        </button>
        <span style={{
          flex: 1, fontSize: 16, fontWeight: 700, color: COLOR.text,
          letterSpacing: -0.1,
        }}>Atmos Eye</span>
        <button title="Notifications"
          style={{
            width: 28, height: 28, padding: 0,
            border: `1px solid ${COLOR.border}`, borderRadius: 4,
            backgroundColor: COLOR.cardBg, cursor: "pointer", color: COLOR.text,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
          <Bell size={14} />
        </button>
      </div>

      {/* Body — hero CTA + past reports list */}
      <ScreenBody padBottom={16}>
        <div style={{ padding: 16, backgroundColor: COLOR.cardBg }}>
          <button onClick={onCreateNew}
            style={{
              width: "100%", padding: "20px 24px",
              backgroundColor: COLOR.primary, color: COLOR.primaryFg,
              border: "none", borderRadius: 8,
              fontFamily: FG, fontWeight: 700, fontSize: 20,
              cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 12,
            }}>
            <Camera size={18} />
            Report UAS Sighting
          </button>
        </div>

        <div style={{
          fontSize: TXT.label, fontWeight: 700,
          letterSpacing: 0.6, textTransform: "uppercase",
          color: COLOR.textMuted,
          padding: "20px 24px 8px",
        }}>Past reports</div>

        {reports.length === 0 ? (
          <div style={{
            padding: "20px 24px 32px",
            fontSize: 14, color: COLOR.textMuted,
            lineHeight: 1.5,
          }}>
            No reports yet. Tap <b>Report UAS Sighting</b> above to file your first one.
          </div>
        ) : reports.map((r) => (
          <BigListRow key={r.id}
            id={r.id}
            sub={fmtDate(r.createdAtMs)}
            onClick={() => onOpenReport(r.id)}
          />
        ))}
      </ScreenBody>

      <HamburgerDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onProfile={() => { setDrawerOpen(false); onOpenProfile(); }}
        onHistory={() => { setDrawerOpen(false); onOpenHistory(); }}
        onSettings={() => { setDrawerOpen(false); onOpenSettings(); }}
        onHelp={() => { setDrawerOpen(false); onOpenHelp(); }}
        onSignOut={() => { setDrawerOpen(false); onSignOut(); }}
      />
    </>
  );
}

/* =====================================================================
   HAMBURGER DRAWER — slides in from the left
   ===================================================================== */
function HamburgerDrawer({
  open, onClose, onProfile, onHistory, onSettings, onHelp, onSignOut,
}: {
  open: boolean;
  onClose: () => void;
  onProfile: () => void;
  onHistory: () => void;
  onSettings: () => void;
  onHelp: () => void;
  onSignOut: () => void;
}) {
  if (!open) return null;
  const items: { label: string; onClick: () => void; danger?: boolean }[] = [
    { label: "Profile",  onClick: onProfile  },
    { label: "History",  onClick: onHistory  },
    { label: "Settings", onClick: onSettings },
    { label: "Log Out",  onClick: onSignOut, danger: true },
  ];
  // (Help intentionally omitted from the drawer — not in the mockup.)
  void onHelp;
  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 60,
      backgroundColor: COLOR.cardBg,
      display: "flex", flexDirection: "column",
    }}>
      {/* Header: "Menu" + X */}
      <div style={{
        display: "flex", alignItems: "center",
        padding: "20px 24px 16px",
        borderBottom: `1px solid ${COLOR.divider}`,
      }}>
        <span style={{
          flex: 1, fontSize: 20, fontWeight: 700, color: COLOR.text,
          letterSpacing: -0.2,
        }}>Menu</span>
        <button onClick={onClose} style={{
          width: 30, height: 30, padding: 0, border: "none",
          backgroundColor: "transparent", cursor: "pointer", color: COLOR.text,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}><XIcon size={26} strokeWidth={2.2} /></button>
      </div>
      {/* Big-text items */}
      <div style={{ flex: 1 }}>
        {items.map((it) => (
          <button key={it.label} onClick={it.onClick}
            style={{
              width: "100%",
              display: "flex", alignItems: "center",
              padding: "28px 24px",
              border: "none",
              borderBottom: `1px solid ${COLOR.divider}`,
              backgroundColor: "transparent",
              cursor: "pointer", fontFamily: FG, textAlign: "left",
              color: it.danger ? COLOR.edit : COLOR.text,
              fontSize: 36, fontWeight: 700, letterSpacing: -0.5,
            }}>{it.label}</button>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   SETTINGS SCREEN  (NEW)
   ===================================================================== */
function SettingsScreen({
  onBack, onOpenHistory, lang, onChangeLang,
}: {
  onBack: () => void;
  onOpenHistory: () => void;
  lang: "EN" | "HI";
  onChangeLang: (l: "EN" | "HI") => void;
}) {
  const [audio, setAudio] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [autoSubmit, setAutoSubmit] = useState(true);
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  const [autoLock, setAutoLock] = useState<1 | 2 | 5>(2);
  return (
    <>
      <ScreenHeader title="Settings" onBack={onBack} />
      <ScreenBody>
        <SettingsRow label="Audio alerts" value={audio ? "ON" : "OFF"} onClick={() => setAudio((v) => !v)} />
        <SettingsRow label="Language" value={lang === "EN" ? "ENGLISH" : "हिंदी"}
          onClick={() => onChangeLang(lang === "EN" ? "HI" : "EN")} />
        <SettingsRow label="Auto-lock" value={`${autoLock} MIN`}
          onClick={() => setAutoLock((m) => (m === 1 ? 2 : m === 2 ? 5 : 1))} />
        <SettingsRow label="High contrast" value={highContrast ? "ON" : "OFF"} onClick={() => setHighContrast((v) => !v)} />
        <SettingsRow label="Auto-submit when online" value={autoSubmit ? "ON" : "OFF"} onClick={() => setAutoSubmit((v) => !v)} />
        <SettingsRow label="Theme" value={theme.toUpperCase()}
          onClick={() => setTheme((t) => t === "system" ? "light" : t === "light" ? "dark" : "system")} />
        <button onClick={onOpenHistory}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = COLOR.bg)}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          style={{
            width: "100%",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "16px 16px",
            border: "none",
            borderBottom: `1px solid ${COLOR.divider}`,
            backgroundColor: "transparent",
            cursor: "pointer", fontFamily: FG, textAlign: "left",
            color: COLOR.text,
          }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: COLOR.text }}>View past submissions</span>
          <ChevronRight size={14} color={COLOR.textDim} />
        </button>

        <BigSection label="Storage">
          <div style={{ fontSize: 16, fontWeight: 600, color: COLOR.text }}>4 MB of 20 MB used</div>
          <div style={{ fontSize: 12, color: COLOR.textMuted, marginTop: 4, lineHeight: 1.5 }}>
            Reports and queued media stored on this device. Cleared when synced.
          </div>
        </BigSection>

        <BigSection label="About">
          <div style={{ fontSize: 16, fontWeight: 600, color: COLOR.text }}>Atmos Eye 1.0.0</div>
          <div style={{ fontSize: 12, color: COLOR.textMuted, marginTop: 4, lineHeight: 1.5 }}>
            Phase 1 pilot · field reporter
          </div>
        </BigSection>
      </ScreenBody>
    </>
  );
}

function SettingsRow({ label, value, onClick }: {
  label: string;
  value: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = COLOR.bg)}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
      style={{
        width: "100%",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 16px",
        border: "none",
        borderBottom: `1px solid ${COLOR.divider}`,
        backgroundColor: "transparent",
        cursor: "pointer", fontFamily: FG, textAlign: "left",
        color: COLOR.text,
      }}>
      <span style={{ fontSize: 14, fontWeight: 600, color: COLOR.text }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: COLOR.accent,
        letterSpacing: 0.4, textTransform: "uppercase" }}>{value}</span>
    </button>
  );
}

function statusAccent(s: SightingReportStatus): string {
  if (s === "Accepted by Bridge") return COLOR.success;
  if (s === "Queued" || s === "Sending") return COLOR.warn;
  if (s === "Sync failed" || s === "Needs follow-up") return COLOR.danger;
  return COLOR.text;
}

/* =====================================================================
   AE-05 COMPOSER — sighting type + confidence + location
   ===================================================================== */
function ComposerScreen({ draft, onChange, onBack, onNext }: {
  draft: DraftReport;
  onChange: (d: DraftReport) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const sightingTypes: SightingType[] = [
    "Single UAS", "Swarm", "Unknown air activity", "Hostile reconnaissance",
  ];
  const confidences: Confidence[] = ["Low", "Medium", "High"];

  return (
    <>
      <ScreenHeader title="New SITREP" onBack={onBack} />
      <ScreenBody>
        <div style={{
          padding: "16px 24px 4px",
          fontSize: 12, color: COLOR.textMuted, lineHeight: 1.5,
        }}>
          Fire the alert now. You can add direction, count, altitude and other details right after.
        </div>

        <BigSection label="Sighting type">
          <PillStack
            options={sightingTypes}
            value={draft.sightingType}
            onPick={(v) => onChange({ ...draft, sightingType: v as SightingType })}
            tone="primary"
          />
        </BigSection>

        <BigSection label="Confidence">
          <PillStack
            options={confidences}
            value={draft.confidence}
            onPick={(v) => onChange({ ...draft, confidence: v as Confidence })}
            tone="primary"
          />
        </BigSection>

        <BigSection
          label="Source location"
          value={`${draft.lat.toFixed(3)}°N, ${draft.lng.toFixed(3)}°E`}
        />

        <BigSection
          label="Event timestamp"
          value={fmtDateTime(draft.eventTimestampMs)}
        />
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Back"         kind="edit"    onClick={onBack} />
        <BigButton label="Submit alert" kind="primary" onClick={onNext} />
      </BottomActionRow>
    </>
  );
}

/** Vertical full-width pill stack — web style (subtle, smaller). */
function PillStack({ options, value, onPick }: {
  options: string[];
  value: string;
  onPick: (v: string) => void;
  tone?: "primary" | "danger";
}) {
  return (
    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button key={opt} onClick={() => onPick(opt)}
            style={{
              width: "100%", height: 40, padding: "0 12px", borderRadius: 8,
              border: `1px solid ${active ? COLOR.primary : COLOR.border}`,
              backgroundColor: active ? COLOR.primary : COLOR.cardBg,
              color: active ? COLOR.primaryFg : COLOR.text,
              fontFamily: FG, fontSize: 14, fontWeight: 600,
              textAlign: "center", cursor: "pointer",
            }}>{opt}</button>
        );
      })}
    </div>
  );
}

/** Bordered input + tiny uppercase label above + right-side suffix tag. */
function FieldInput({ label, value, onChange, placeholder, suffix }: {
  label: string;
  value: string | number;
  onChange: (s: string) => void;
  placeholder?: string;
  suffix?: string;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{
        fontSize: 12, color: COLOR.textMuted,
        letterSpacing: 0.4, textTransform: "uppercase", fontWeight: 700,
        marginBottom: 8,
      }}>{label}</div>
      <div style={{
        position: "relative",
        border: `1px solid ${COLOR.border}`,
        borderRadius: 8,
        backgroundColor: COLOR.cardBg,
      }}>
        <input
          type="number" inputMode="numeric"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%", height: 44, boxSizing: "border-box",
            padding: "0 60px 0 16px",
            border: "none", outline: "none", backgroundColor: "transparent",
            fontFamily: FG, fontSize: 14, fontWeight: 500, color: COLOR.text,
            borderRadius: 8,
          }}
        />
        {suffix && (
          <span style={{
            position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
            fontSize: 12, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase",
            color: COLOR.textMuted,
          }}>{suffix}</span>
        )}
      </div>
    </div>
  );
}

function BigChips({ options, value, onPick }: {
  options: string[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button key={opt} onClick={() => onPick(opt)}
            style={{
              padding: "8px 12px", borderRadius: 999,
              border: `1px solid ${active ? COLOR.primary : COLOR.border}`,
              backgroundColor: active ? COLOR.primary : COLOR.cardBg,
              color: active ? COLOR.primaryFg : COLOR.text,
              fontFamily: FG, fontSize: 12, fontWeight: 600,
              cursor: "pointer",
            }}>{opt}</button>
        );
      })}
    </div>
  );
}

/* =====================================================================
   AE-06 MEDIA
   ===================================================================== */
function MediaScreen({ draft, onChange, onBack, onNext }: {
  draft: DraftReport;
  onChange: (d: DraftReport) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const addMedia = (kind: MediaAttachment["kind"]) => {
    const m: MediaAttachment = {
      id: `m-${Date.now().toString(36)}`,
      kind, status: "captured", capturedAtMs: Date.now(),
      bytes: kind === "photo" ? 90_000 : kind === "audio" ? 24_000 : 4_400_000,
    };
    onChange({ ...draft, media: [...draft.media, m] });
  };
  const remove = (id: string) => onChange({ ...draft, media: draft.media.filter((m) => m.id !== id) });

  return (
    <>
      <ScreenHeader title="Evidence" onBack={onBack} />
      <ScreenBody>
        <BigSection label="Capture (optional)">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
            <BigCaptureBtn icon={<Camera size={22} />} label="Photo" onClick={() => addMedia("photo")} />
            <BigCaptureBtn icon={<ImageIcon size={22} />} label="Video" onClick={() => addMedia("video")} />
            <BigCaptureBtn icon={<Mic size={22} />} label="Audio" onClick={() => addMedia("audio")} />
          </div>
        </BigSection>

        <BigSection label={`Attached (${draft.media.length})`}>
          {draft.media.length === 0 ? (
            <div style={{
              padding: "12px 0", fontSize: 14, color: COLOR.textMuted,
              lineHeight: 1.5,
            }}>No media yet. Capture is optional but improves analyst confidence.</div>
          ) : draft.media.map((m) => (
            <div key={m.id} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "12px 0", borderBottom: `1px solid ${COLOR.divider}`,
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: 4,
                backgroundColor: COLOR.bgAlt,
                border: `1px solid ${COLOR.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {m.kind === "photo" && <Camera size={14} color={COLOR.text} />}
                {m.kind === "video" && <ImageIcon size={14} color={COLOR.text} />}
                {m.kind === "audio" && <Mic size={14} color={COLOR.text} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, textTransform: "capitalize" }}>{m.kind}</div>
                <div style={{ fontSize: 12, color: COLOR.textMuted, marginTop: 0 }}>
                  {m.bytes ? `${(m.bytes / 1000).toFixed(0)} KB` : "—"}
                </div>
              </div>
              <button onClick={() => remove(m.id)} style={{
                width: 30, height: 30, padding: 0, borderRadius: 4,
                border: `1px solid ${COLOR.border}`,
                backgroundColor: COLOR.cardBg, cursor: "pointer", color: COLOR.danger,
                display: "inline-flex", alignItems: "center", justifyContent: "center",
              }}><Trash2 size={13} /></button>
            </div>
          ))}
        </BigSection>
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Back"     kind="edit"    onClick={onBack} />
        <BigButton label="Continue" kind="primary" onClick={onNext} />
      </BottomActionRow>
    </>
  );
}

function BigCaptureBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      padding: "16px 0", borderRadius: 8,
      border: `1px solid ${COLOR.border}`,
      backgroundColor: COLOR.cardBg, cursor: "pointer",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
      fontFamily: FG, color: COLOR.text,
    }}>
      {icon}
      <span style={{ fontSize: 12, fontWeight: 600, color: COLOR.text }}>{label}</span>
    </button>
  );
}

/* =====================================================================
   AE-07 DETAILS
   ===================================================================== */
function DetailsScreen({ draft, onChange, onBack, onNext }: {
  draft: DraftReport;
  onChange: (d: DraftReport) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <>
      <ScreenHeader title="Sighting details" onBack={onBack} />
      <ScreenBody>
        <BigSection label="UAS count">
          <PillStack
            options={["1", "2", "3", "4", "5+"]}
            value={draft.countUas != null ? (draft.countUas >= 5 ? "5+" : String(draft.countUas)) : ""}
            onPick={(v) => onChange({ ...draft, countUas: v === "5+" ? 5 : Number(v) })}
            tone="primary"
          />
        </BigSection>

        <BigSection label="Direction">
          <PillStack
            options={["N", "NE", "E", "SE", "S", "SW", "W", "NW"]}
            value={draft.movementDirection ?? ""}
            onPick={(v) => onChange({ ...draft, movementDirection: v })}
            tone="primary"
          />
        </BigSection>

        <BigSection label="Pattern">
          <PillStack
            options={["Linear", "Loitering", "Erratic"]}
            value={draft.movementPattern ?? ""}
            onPick={(v) => onChange({ ...draft, movementPattern: v as DraftReport["movementPattern"] })}
            tone="primary"
          />
        </BigSection>

        <BigSection label="Altitude">
          <FieldInput
            label="Altitude AGL (m)"
            suffix="AGL (M)"
            value={draft.altitudeEstimateM ?? ""}
            placeholder="600"
            onChange={(s) => onChange({ ...draft, altitudeEstimateM: s === "" ? undefined : Number(s) })}
          />
        </BigSection>

        <BigSection label="Speed">
          <FieldInput
            label="Speed (km/h)"
            suffix="KM/H"
            value={draft.speedEstimateKmh ?? ""}
            placeholder="110"
            onChange={(s) => onChange({ ...draft, speedEstimateKmh: s === "" ? undefined : Number(s) })}
          />
        </BigSection>

        <BigSection label="Sound">
          <PillStack
            options={["Heard", "Silent"]}
            value={draft.soundPresent == null ? "" : draft.soundPresent ? "Heard" : "Silent"}
            onPick={(v) => onChange({ ...draft, soundPresent: v === "Heard" })}
            tone="primary"
          />
        </BigSection>

        <BigSection label="Note">
          <div style={{
            marginTop: 16,
            border: `1.5px solid ${COLOR.divider}`,
            borderRadius: 6,
          }}>
            <textarea value={draft.freeTextNote ?? ""}
              onChange={(e) => onChange({ ...draft, freeTextNote: e.target.value })}
              rows={3}
              placeholder="Anything else the analyst should know…"
              style={{
                width: "100%", padding: "16px 20px",
                border: "none", outline: "none", backgroundColor: "transparent",
                fontFamily: FG, fontSize: 16, fontWeight: 600,
                color: COLOR.text, resize: "vertical",
                borderRadius: 6,
              }} />
          </div>
        </BigSection>
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Back"   kind="edit"    onClick={onBack} />
        <BigButton label="Review" kind="primary" onClick={onNext} />
      </BottomActionRow>
    </>
  );
}

/* =====================================================================
   AE-08 REVIEW  (matches SITREP detail mockup: big labels + EDIT/SUBMIT)
   ===================================================================== */
function ReviewScreen({ draft, connection, onBack, onEditSection, onSubmit }: {
  draft: DraftReport;
  connection: "Online" | "Weak" | "Offline";
  onBack: () => void;
  onEditSection: (s: EyeView) => void;
  onSubmit: () => void;
}) {
  return (
    <>
      <ScreenHeader title="Review details" onBack={onBack} />
      <ScreenBody>
        <BigSection label="Sighting type"  value={draft.sightingType} />
        <BigSection label="Confidence"     value={draft.confidence} />
        <BigSection label="UAS count"      value={draft.countUas != null ? (draft.countUas >= 5 ? "5+" : String(draft.countUas)) : "—"} />
        <BigSection label="Direction"      value={draft.movementDirection ?? "—"} />
        <BigSection label="Pattern"        value={draft.movementPattern ?? "—"} />
        <BigSection label="Altitude"       value={draft.altitudeEstimateM != null ? `${draft.altitudeEstimateM} m` : "—"} />
        <BigSection label="Speed"          value={draft.speedEstimateKmh != null ? `${draft.speedEstimateKmh} km/h` : "—"} />
        <BigSection label="Sound"          value={draft.soundPresent == null ? "—" : draft.soundPresent ? "Heard" : "Silent"} />
        <BigSection label="Source location" value={`${draft.lat.toFixed(3)}°N, ${draft.lng.toFixed(3)}°E`} />
        <BigSection label="Event timestamp" value={fmtDateTime(draft.eventTimestampMs)} />
        <BigSection label="Media"          value={draft.media.length === 0 ? "None" : `${draft.media.length} attached`} />
        <BigSection label="Note"           value={draft.freeTextNote || "—"} />

        {connection === "Offline" && (
          <div style={{
            padding: "16px 24px",
            fontSize: 14, color: COLOR.warn, lineHeight: 1.5,
          }}>
            You're offline — the SITREP will be queued safely on this device and sent automatically when connectivity is restored.
          </div>
        )}
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Edit"         kind="edit"    onClick={() => onEditSection("details")} />
        <BigButton label="Save details" kind="primary" onClick={onSubmit} />
      </BottomActionRow>
    </>
  );
}

/* =====================================================================
   AE-09 SUBMITTED
   ===================================================================== */
function SubmittedScreen({ reportId, onHome, onAddDetails }: {
  reportId: string;
  onHome: () => void;
  onAddDetails: () => void;
}) {
  return (
    <>
      <ScreenHeader title="Submitted" />
      <ScreenBody>
        <div style={{
          padding: "28px 16px 12px",
          display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: 999,
            backgroundColor: COLOR.pillBgGreen,
            border: `1px solid ${COLOR.success}40`,
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: 16,
          }}>
            <CheckCircle2 size={28} color={COLOR.success} />
          </div>
          <div style={{
            fontSize: TXT.hero, fontWeight: 700, color: COLOR.text,
            letterSpacing: -0.2,
          }}>Alert sent</div>
          <div style={{
            fontSize: 14, color: COLOR.textMuted, lineHeight: 1.5,
            marginTop: 8, maxWidth: 280,
          }}>
            Command has been notified. Add direction, count, altitude and other details now — analysts will use them as they arrive.
          </div>
        </div>

        <BigSection label="Reference" value={reportId} />

        <div style={{
          padding: "16px 24px",
          fontSize: 12, color: COLOR.textMuted, lineHeight: 1.5,
        }}>
          The initial alert is queued for transfer. Receipt on the army side is confirmed separately by Atmos Bridge.
        </div>
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Skip"        kind="ghost"   onClick={onHome} />
        <BigButton label="Add Details" kind="primary" onClick={onAddDetails} />
      </BottomActionRow>
    </>
  );
}

/* =====================================================================
   AE-10 PROFILE
   ===================================================================== */
function ProfileScreen({ onBack, onSignOut }: { onBack: () => void; onSignOut: () => void }) {
  return (
    <>
      <ScreenHeader title="Profile" onBack={onBack}
        right={
          <button title="Notifications" style={{
            width: 30, height: 30, padding: 0, border: "none",
            backgroundColor: "transparent", cursor: "pointer", color: COLOR.text,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}><Bell size={22} /></button>
        }
      />
      <ScreenBody>
        <BigSection label="Reporter">
          <div style={{
            fontSize: TXT.hero, fontWeight: 700, color: COLOR.text,
            lineHeight: 1.2, letterSpacing: -0.2,
          }}>Sep R. Singh</div>
          <div style={{
            fontSize: 12, color: COLOR.textMuted, marginTop: 4,
          }}>Field reporter</div>
        </BigSection>

        <BigSection label="Service ID"   value="S/12345" />
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Sign out" kind="edit" onClick={onSignOut} />
      </BottomActionRow>
    </>
  );
}

/* =====================================================================
   AE-11 SYNC + QUEUE
   ===================================================================== */
function HistoryScreen({ onBack, connection, onOpenReport }: {
  onBack: () => void;
  connection: "Online" | "Weak" | "Offline";
  onOpenReport: (id: string) => void;
}) {
  const reports = [...getSightingReports()].sort((a, b) => b.createdAtMs - a.createdAtMs);
  return (
    <>
      <ScreenHeader title="History" onBack={onBack} />
      <ScreenBody padBottom={0}>
        <div style={{
          padding: "12px 16px 12px",
          fontSize: TXT.meta, color: COLOR.textMuted,
          borderBottom: `1px solid ${COLOR.divider}`,
        }}>
          {reports.length} {reports.length === 1 ? "report" : "reports"} · connection {connection.toLowerCase()}
        </div>
        {reports.length === 0 ? (
          <div style={{
            padding: "44px 24px",
            fontSize: 14, color: COLOR.textMuted,
            textAlign: "center", lineHeight: 1.5,
          }}>No past submissions yet.</div>
        ) : reports.map((r) => (
          <div key={r.id} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 16px",
            borderBottom: `1px solid ${COLOR.divider}`,
            backgroundColor: COLOR.cardBg,
          }}>
            <button onClick={() => onOpenReport(r.id)} style={{
              flex: 1, minWidth: 0, padding: 0, border: "none",
              background: "transparent", cursor: "pointer", textAlign: "left",
              fontFamily: FG,
            }}>
              <div style={{
                fontSize: 14, fontWeight: 700, color: COLOR.text,
                letterSpacing: -0.1, lineHeight: 1.2,
                fontFamily: FG,
              }}>{r.id}</div>
              <div style={{
                fontSize: 12, color: COLOR.textMuted,
                marginTop: 4, fontWeight: 500,
              }}>{fmtDate(r.createdAtMs)}</div>
            </button>
            <span style={{
              fontSize: 12, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase",
              color: statusAccent(r.status),
              padding: "4px 8px", borderRadius: 999,
              backgroundColor: `${statusAccent(r.status)}15`,
              border: `1px solid ${statusAccent(r.status)}40`,
              whiteSpace: "nowrap",
            }}>{r.status}</span>
            {(r.status === "Queued" || r.status === "Sync failed" || r.status === "Needs follow-up") && (
              <button onClick={() => retrySightingReport(r.id)} style={{
                padding: "4px 12px", borderRadius: 4,
                border: `1px solid ${COLOR.border}`,
                backgroundColor: "transparent", color: COLOR.text, cursor: "pointer",
                fontFamily: FG, fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
                textTransform: "uppercase",
              }}>Retry</button>
            )}
          </div>
        ))}
      </ScreenBody>
    </>
  );
}

/* =====================================================================
   AE-12 HELP & SOPS
   ===================================================================== */
function HelpScreen({ onBack }: { onBack: () => void }) {
  return (
    <>
      <ScreenHeader title="Help & SOPs" onBack={onBack} />
      <ScreenBody>
        <BigSection label="When to report">
          <div style={bigHelpText}>
            Report any unidentified airborne object that could be a UAS. If in doubt, report — analysts will triage.
          </div>
        </BigSection>
        <BigSection label="What to capture">
          <div style={bigHelpText}>
            Sighting type · confidence · direction · altitude · speed · sound · payload suspicion · brief note. Photo or short video helps but is optional.
          </div>
        </BigSection>
        <BigSection label="Offline behaviour">
          <div style={bigHelpText}>
            Reports submitted while offline are queued locally and sent automatically once Atmos Eye reconnects. The reporter status reflects local state only.
          </div>
        </BigSection>
        <BigSection label="Security">
          <div style={bigHelpText}>
            Reports cannot be edited after submission. The audit log is read-only and visible to command. Loss of device must be reported immediately.
          </div>
        </BigSection>
      </ScreenBody>
    </>
  );
}

const bigHelpText: React.CSSProperties = {
  fontSize: 16, color: COLOR.text, lineHeight: 1.5, marginTop: 8,
};

/* =====================================================================
   AE-13 REPORT DETAIL & ENRICH  (matches SITREP detail mockup)
   ===================================================================== */
function ReportDetailScreen({ reportId, onBack }: { reportId: string; onBack: () => void }) {
  const report = getSightingReports().find((r) => r.id === reportId);
  if (!report) {
    return (
      <>
        <ScreenHeader title="SITREP" onBack={onBack} />
        <ScreenBody>
          <BigSection label="Not found" value="—" />
        </ScreenBody>
      </>
    );
  }
  return (
    <>
      <ScreenHeader title={report.id} onBack={onBack} />
      <ScreenBody padBottom={0}>
        <BigSection label="Sighting type"   value={report.sightingType} />
        <BigSection label="Confidence"      value={report.confidence} />
        <BigSection label="UAS count"       value={report.countUas != null ? (report.countUas >= 5 ? "5+" : String(report.countUas)) : "—"} />
        <BigSection label="Direction"       value={report.movementDirection ?? "—"} />
        <BigSection label="Pattern"         value={report.movementPattern ?? "—"} />
        <BigSection label="Altitude"        value={report.altitudeEstimateM != null ? `${report.altitudeEstimateM} m` : "—"} />
        <BigSection label="Speed"           value={report.speedEstimateKmh != null ? `${report.speedEstimateKmh} km/h` : "—"} />
        <BigSection label="Sound"           value={report.soundPresent == null ? "—" : report.soundPresent ? "Heard" : "Silent"} />
        <BigSection label="Source location" value={`${report.lat.toFixed(3)}°N, ${report.lng.toFixed(3)}°E${report.locationAccuracyM ? ` · ±${report.locationAccuracyM} m` : ""}`} />
        <BigSection label="Event timestamp" value={fmtDateTime(report.eventTimestampMs)} />
        <BigSection label="Submitted"       value={report.submittedAtMs ? fmtDateTime(report.submittedAtMs) : "—"} />
        <BigSection label="Media"           value={report.media.length === 0 ? "None" : `${report.media.length} attached`} />
        <BigSection label="Note"            value={report.freeTextNote || "—"} />

        <BigSection label="Reporter">
          <div style={{
            fontSize: 28, fontWeight: 700, color: COLOR.text,
            lineHeight: 1.1, letterSpacing: -0.3,
          }}>{`${report.reporterRank ?? ""} ${report.reporterName}`.trim()}</div>
          <div style={{
            fontSize: 14, color: COLOR.textMuted, marginTop: 8,
            letterSpacing: 0.4, textTransform: "uppercase", fontWeight: 600,
          }}>{report.status}</div>
        </BigSection>
      </ScreenBody>
      <BottomActionRow>
        <BigButton label="Done" kind="primary" onClick={onBack} />
      </BottomActionRow>
    </>
  );
}

/* =====================================================================
   UTILITIES
   ===================================================================== */
function fmtDate(ms: number): string {
  const d = new Date(ms);
  // Canonical date format: "12 June 2026"
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/* =====================================================================
   CAMERA-FIRST REPORT FLOW (AE-05 alt)
   Camera viewfinder is the page; one question floats over the bottom
   half at a time. Each question is answerable by tap OR by voice.
   ===================================================================== */

type QField =
  | "perception"          // gate question — what can the operator actually observe
  | "sightingType"
  | "confidence"
  | "countUas"
  | "payload"             // yes / no / maybe — is the UAS carrying something
  | "movementDirection"
  | "movementPattern"
  | "altitudeEstimateM"
  | "distanceEstimateM"
  | "speedEstimateKmh"
  | "soundPresent"
  | "soundCharacter"
  | "lightSignature"
  | "note";

/** Always-first generic question — the operator declares what they can
 *  actually sense before any visual/audio specifics. The answer routes
 *  the rest of the flow. */
const PERCEPTION_Q: QSpec = {
  id: "perception",
  prompt: "What can you observe?",
  promptHi: "आप क्या देख/सुन सकते हैं?",
  options: [
    { label: "Seen",        labelHi: "देखा",          value: "visual", aliases: ["see", "visible", "i can see", "spot", "spotted", "drone visible"] },
    { label: "Heard only",  labelHi: "केवल सुना",     value: "audio",  aliases: ["hear", "sound", "audible", "can't see", "cannot see", "only sound", "just sound", "hear only"] },
    { label: "Seen + heard", labelHi: "देखा + सुना",   value: "both",   aliases: ["both", "see and hear", "both see and hear", "hear and see"] },
    { label: "Unsure",      labelHi: "अनिश्चित",      value: "unsure", aliases: ["unsure", "not sure", "maybe", "something", "weird", "unknown"] },
  ],
};

interface QSpec {
  id: QField;
  prompt: string;
  promptHi?: string;
  hint?: string;
  hintHi?: string;
  options?: { label: string; labelHi?: string; value: string | number | boolean; aliases?: string[] }[];
  slider?: {
    min: number; max: number; step?: number;
    ticks: { v: number; label: string }[];
    unit?: string; default?: number;
  };
  freeText?: boolean;
  optional?: boolean;
}

/** Day flow — vision-led. Only the 4 most important calls. */
/* Shared option blocks reused by day + night flows.
 * "Not Sure" sentinel is the explicit, observable answer for any field
 * the operator can't commit to — stored as a distinguishable value so
 * downstream consumers don't conflate "skipped" with "uncertain". */
const COMPASS_OPTIONS = [
  { label: "N",  labelHi: "उ",   value: "N",  aliases: ["north"] },
  { label: "NE", labelHi: "उ-पू", value: "NE", aliases: ["north east", "northeast"] },
  { label: "E",  labelHi: "पू",  value: "E",  aliases: ["east"] },
  { label: "SE", labelHi: "द-पू", value: "SE", aliases: ["south east", "southeast"] },
  { label: "S",  labelHi: "द",   value: "S",  aliases: ["south"] },
  { label: "SW", labelHi: "द-प",  value: "SW", aliases: ["south west", "southwest"] },
  { label: "W",  labelHi: "प",   value: "W",  aliases: ["west"] },
  { label: "NW", labelHi: "उ-प",  value: "NW", aliases: ["north west", "northwest"] },
  { label: "Not Sure", labelHi: "अनिश्चित", value: "unsure", aliases: ["not sure", "unsure", "unknown"] },
];

/* 4-button option blocks — final spec. Designed for one-tap answers
 * under sun glare. Numeric fields store the midpoint of each bucket so
 * downstream consumers still get numbers; categorical fields store the
 * exact label. */
const COUNT_OPTIONS = [
  { label: "1",    labelHi: "1",    value: 1,  aliases: ["one", "single", "1"] },
  { label: "2–4",  labelHi: "2–4",  value: 3,  aliases: ["few", "two", "three", "four"] },
  { label: "5–10", labelHi: "5–10", value: 7,  aliases: ["several", "five", "ten"] },
  { label: "11+",  labelHi: "11+",  value: 12, aliases: ["many", "swarm", "lots", "eleven plus"] },
];

const TYPE_OPTIONS = [
  { label: "Multi Rotor",        labelHi: "मल्टी रोटर",   value: "Multi rotor",       aliases: ["quad", "rotor", "multirotor", "drone", "quadcopter"] },
  { label: "Fixed Wing",         labelHi: "फिक्स्ड विंग",  value: "Fixed wing",        aliases: ["plane", "fixed wing", "winged"] },
  { label: "Loitering Munition", labelHi: "लूटरिंग",      value: "Loitering munition", aliases: ["loitering", "munition", "kamikaze", "suicide drone"] },
  { label: "Unknown",            labelHi: "अज्ञात",        value: "Unknown",            aliases: ["unknown", "unsure", "cant tell"] },
];

const PAYLOAD_OPTIONS = [
  { label: "Yes + dangerous",  labelHi: "हाँ — खतरनाक",   value: "Yes — dangerous",  aliases: ["weapon", "munition", "warhead", "bomb", "armed", "dangerous"] },
  { label: "Yes with sensor",  labelHi: "हाँ — सेंसर",     value: "Yes — sensor",     aliases: ["camera", "sensor", "eo", "ir", "spy", "recon", "surveillance"] },
  { label: "No",               labelHi: "नहीं",            value: "No",               aliases: ["no", "none", "nothing"] },
  { label: "Maybe",            labelHi: "शायद",          value: "Maybe",            aliases: ["maybe", "unsure", "not sure", "possibly"] },
];

const DISTANCE_OPTIONS = [
  { label: "< 250 m",        labelHi: "< 250 मी",  value: 150,  aliases: ["close", "near", "under 250"] },
  { label: "250 m – 1000 m", labelHi: "250–1000 मी", value: 625, aliases: ["medium distance", "mid range"] },
  { label: "> 1000 m",       labelHi: "> 1000 मी", value: 1500, aliases: ["far", "distant", "over 1km"] },
  { label: "Not Sure",       labelHi: "अनिश्चित",   value: -1,   aliases: ["not sure", "unsure", "unknown distance"] },
];

const SPEED_OPTIONS = [
  { label: "Stationary", labelHi: "स्थिर",  value: 0,   aliases: ["stationary", "still", "hover", "hovering"] },
  { label: "Slow",       labelHi: "धीमा",   value: 25,  aliases: ["slow", "drift"] },
  { label: "Medium",     labelHi: "मध्यम",  value: 70,  aliases: ["medium", "normal", "cruise"] },
  { label: "Fast",       labelHi: "तेज",    value: 140, aliases: ["fast", "quick", "rapid"] },
];

const MOVEMENT_OPTIONS = [
  { label: "Linear",    labelHi: "रेखीय",      value: "Linear",    aliases: ["linear", "straight", "direct"] },
  { label: "Loitering", labelHi: "मँडराते",     value: "Loitering", aliases: ["loitering", "circling", "orbiting"] },
  { label: "Erratic",   labelHi: "अनियमित",    value: "Erratic",   aliases: ["erratic", "random", "zigzag", "unpredictable"] },
  { label: "Not Sure",  labelHi: "अनिश्चित",   value: "Not sure",  aliases: ["not sure", "unsure", "unknown movement"] },
];

/** Visual flow — operator can see it. Per spec:
 *  Count → Type → Payload → Distance → Speed → Heading → Movement Type. */
const DAY_QUESTIONS: QSpec[] = [
  { id: "countUas",           prompt: "How many?",      promptHi: "कितने?",            options: COUNT_OPTIONS },
  { id: "sightingType",       prompt: "Type?",          promptHi: "प्रकार?",            options: TYPE_OPTIONS },
  { id: "payload",            prompt: "Carrying a payload?", promptHi: "पेलोड?",       options: PAYLOAD_OPTIONS },
  { id: "distanceEstimateM",  prompt: "Distance?",      promptHi: "दूरी?",              options: DISTANCE_OPTIONS },
  { id: "speedEstimateKmh",   prompt: "Speed?",         promptHi: "गति?",              options: SPEED_OPTIONS },
  { id: "movementDirection",  prompt: "Heading?",       promptHi: "दिशा?",             options: COMPASS_OPTIONS },
  { id: "movementPattern",    prompt: "Movement?",      promptHi: "गति का प्रकार?",     options: MOVEMENT_OPTIONS },
];

/** Audio-only flow — operator can't see it, just heard. Per spec:
 *  Type → Direction → Distance. */
const NIGHT_QUESTIONS: QSpec[] = [
  { id: "sightingType",       prompt: "Type?",          promptHi: "प्रकार?",            options: TYPE_OPTIONS },
  { id: "movementDirection",  prompt: "Direction?",     promptHi: "दिशा?",             options: COMPASS_OPTIONS,
    hint: "Point in the direction and tap done", hintHi: "दिशा की ओर इशारा करें और 'हो गया' दबाएँ" },
  { id: "distanceEstimateM",  prompt: "Distance?",      promptHi: "दूरी?",              options: DISTANCE_OPTIONS },
];

// Legacy alias — keeps any other references compiling.
const QUESTIONS = DAY_QUESTIONS;

/* Minimal Web Speech API typings (vendor-prefixed, lazy). */
type SR = any;
function getSpeechRecognition(): SR | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function CameraReportScreen({
  draft, onChange, connection, reportId, lang, onBegin, onDone,
}: {
  draft: DraftReport;
  onChange: (d: DraftReport) => void;
  connection: "Online" | "Weak" | "Offline";
  reportId: string | null;
  lang: "EN" | "HI";
  onBegin: (d: DraftReport) => void;
  onDone: () => void;
}) {
  // Pick prompt/hint/label strings for the operator's chosen language.
  const tPrompt = (q: QSpec) => (lang === "HI" && q.promptHi) ? q.promptHi : q.prompt;
  const tHint   = (q: QSpec) => (lang === "HI" && q.hintHi)   ? q.hintHi   : q.hint;
  const tLabel  = (o: { label: string; labelHi?: string }) =>
    (lang === "HI" && o.labelHi) ? o.labelHi : o.label;
  // Day vs Night mode — AUTO-DETECTED on mount from local time + the
  // device prefers-color-scheme hint. Operator can override by tapping
  // the mode chip in the top bar (switches `modeAuto` off).
  const detectMode = (): "day" | "night" => {
    const hour = new Date().getHours();
    const byTime: "day" | "night" = (hour >= 6 && hour < 19) ? "day" : "night";
    if (typeof window !== "undefined" && window.matchMedia) {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      // Dark scheme hint nudges twilight hours toward night.
      if (prefersDark && (hour < 7 || hour >= 18)) return "night";
    }
    return byTime;
  };
  const [mode, setModeRaw] = useState<"day" | "night">(detectMode);
  const [modeAuto, setModeAuto] = useState(true);
  const [modeHintVisible, setModeHintVisible] = useState(true);
  const setMode = (m: "day" | "night") => { setModeRaw(m); setModeAuto(false); };
  useEffect(() => {
    const t = setTimeout(() => setModeHintVisible(false), 2600);
    return () => clearTimeout(t);
  }, []);

  const [step, setStep] = useState(0);
  const [photoTaken, setPhotoTaken] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string>("");
  const [voiceErr, setVoiceErr] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [done, setDone] = useState(false);
  const recRef = React.useRef<any>(null);
  // New HUD/state — frames count, TTS mute, manual lock, recording.
  const [framesSent, setFramesSent] = useState(0);
  const [snapCount, setSnapCount] = useState(0);
  const [ttsMuted, setTtsMuted] = useState(false);
  const [manualLockAt, setManualLockAt] = useState<{ cx: number; cy: number } | null>(null);
  const [recordingAudio, setRecordingAudio] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const recordTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  // Demo geo — small offsets driven by detection position for realism.
  const geoLat = 28.6139;
  const geoLng = 77.2090;
  const draftRef = React.useRef<DraftReport>(draft);
  useEffect(() => { draftRef.current = draft; }, [draft]);
  const snapCountRef = React.useRef(0);

  // Perception gate (answer to the first question). Drives the rest
  // of the flow so we don't ask "what did you see" if there's nothing
  // to see, and don't ask sound questions when vision is plenty.
  const [perception, setPerception] = useState<"visual" | "audio" | "both" | "unsure" | null>(null);

  // Active question set is computed from the perception answer + the
  // auto-detected mode (which still controls the visual chrome).
  const ACTIVE_QUESTIONS = useMemo<QSpec[]>(() => {
    if (!perception) return [PERCEPTION_Q];
    // Two clean branches based on whether the operator can SEE the drone.
    //   • Can see it (visual / both / unsure) → vision-led flow.
    //   • Can ONLY hear it (audio)            → audio-led flow, the only
    //     branch that asks "what does it sound like?"
    const tail = perception === "audio" ? NIGHT_QUESTIONS : DAY_QUESTIONS;
    const seen = new Set<QField>();
    const deduped = tail.filter((q) => { if (seen.has(q.id)) return false; seen.add(q.id); return true; });
    return [PERCEPTION_Q, ...deduped];
  }, [perception]);

  // Push the initial SITREP record on mount — flow is live immediately.
  useEffect(() => {
    if (!reportId) onBegin(draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Stream the latest draft state into the already-submitted record so
   *  the receiving end (Bridge / Reports) sees enrichment live. */
  const streamEnrich = (d: DraftReport) => {
    if (!reportId) return;
    enrichSightingReport(reportId, {
      sightingType: d.sightingType,
      confidence: d.confidence,
      countUas: d.countUas,
      movementDirection: d.movementDirection,
      movementPattern: d.movementPattern,
      altitudeEstimateM: d.altitudeEstimateM,
      distanceEstimateM: d.distanceEstimateM,
      speedEstimateKmh: d.speedEstimateKmh,
      soundPresent: d.soundPresent,
      visualLightSignature: d.visualLightSignature,
      payloadSuspicion: d.payloadSuspicion,
      freeTextNote: d.freeTextNote,
      media: d.media,
    });
  };

  // === Camera controls ============================================
  const ZOOM_STEPS = [1, 2, 4, 10];
  const [zoomIdx, setZoomIdx] = useState(0); // default to 1×
  const zoom = ZOOM_STEPS[zoomIdx];
  // Heading 0..359° — true bearing the camera is pointed at.
  // Drag-rotate as a stand-in for device magnetometer.
  const [heading, setHeading] = useState(45);
  // Pitch -45..+45° — negative = looking down, positive = looking up.
  const [pitch, setPitch] = useState(15);
  // Roll for level indicator
  const [roll, setRoll] = useState(-2);

  /** Compass bearing → 8-point compass label (matches movementDirection options). */
  const bearingTo8Point = (deg: number): "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW" => {
    const d = ((deg % 360) + 360) % 360;
    const ix = Math.round(d / 45) % 8;
    return (["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const)[ix];
  };
  /** Rough altitude estimate (m) from pitch + assumed slant of ~600m.
   *  Demo helper — would be replaced by real rangefinder/AR. */
  const estimatedAltitudeM = Math.round(Math.tan((pitch * Math.PI) / 180) * 600);
  const currentBearing = bearingTo8Point(heading);

  // === AI vision (simulated) =====================================
  // A live "detection" floats in the viewfinder. Confidence ramps up
  // as the camera is held steady; classification + count are inferred
  // and offered as one-tap smart-fill suggestions on relevant questions.
  type DetClass = "Single UAS" | "Swarm" | "Bird (rejected)" | "Hostile reconnaissance";
  const [det, setDet] = useState<{
    visible: boolean;
    // viewfinder-relative position (0..1 each axis)
    cx: number; cy: number;
    w: number; h: number;
    // 0..100 — vision confidence
    conf: number;
    cls: DetClass;
    // estimated count of drones in view
    count: number;
    // estimated speed (km/h) + altitude (m)
    speedKmh: number;
    altM: number;
    // tracker state
    locked: boolean;
  }>({
    visible: true, cx: 0.55, cy: 0.36, w: 0.16, h: 0.10,
    conf: 22, cls: "Single UAS", count: 1, speedKmh: 38, altM: 180, locked: false,
  });

  // Drift the target slightly + ramp confidence so it feels live.
  useEffect(() => {
    const t = setInterval(() => {
      setDet((d) => {
        const drift = (k: number) => (Math.sin(Date.now() / 1000 + k) * 0.6 + (Math.random() - 0.5) * 0.4) * 0.004;
        const cx = Math.max(0.05, Math.min(0.95, d.cx + drift(0)));
        const cy = Math.max(0.08, Math.min(0.92, d.cy + drift(1.7)));
        const nextConf = Math.min(96, d.conf + (zoom >= 5 ? 4 : zoom >= 2 ? 2.4 : 1.2) + (Math.random() - 0.4) * 1.2);
        // Snap class up to "Swarm" if count grows; demo nudges count at high zoom.
        const count = zoom >= 10 ? 4 : zoom >= 5 ? 2 : 1;
        const cls: DetClass = count >= 3 ? "Swarm"
                              : nextConf > 85 && pitch > 10 ? "Hostile reconnaissance"
                              : "Single UAS";
        const locked = nextConf >= 75;
        return { ...d, cx, cy, conf: nextConf, count, cls, locked };
      });
      setFramesSent((n) => n + 1);
    }, 380);
    return () => clearInterval(t);
  }, [zoom, pitch]);

  // Background snapshot timer — every 3s synthesise a small MediaAttachment
  // (manifest-only) and stream it via enrichSightingReport. Trust signal.
  useEffect(() => {
    if (!reportId || done) return;
    const SNAPSHOT_INTERVAL_MS = 3000;
    const tick = () => {
      const seq = snapCountRef.current + 1;
      snapCountRef.current = seq;
      const m: MediaAttachment = {
        id: `auto-${reportId}-${seq}`,
        kind: "photo",
        status: "manifest-only",
        capturedAtMs: Date.now(),
        bytes: 40_000,
        caption: `auto-snap · frame ${seq}`,
      };
      const next = { ...draftRef.current, media: [...draftRef.current.media, m] };
      onChange(next);
      enrichSightingReport(reportId, { media: next.media });
      setSnapCount(seq);
    };
    const id = setInterval(tick, SNAPSHOT_INTERVAL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportId, done]);

  // Leave-frame edge — which side the target is drifting off, if any.
  const leaveEdge: "N" | "S" | "E" | "W" | null =
    det.cx < 0.1 ? "W" : det.cx > 0.9 ? "E"
    : det.cy < 0.1 ? "N" : det.cy > 0.9 ? "S" : null;

  // === Aim guidance — derive how much to pan/tilt to centre the target.
  // Bore (camera direction) sits at (0.5, 0.38) on the viewfinder.
  // Convert the offset into degrees using approximate phone-camera FOVs.
  const PAN_FOV_DEG  = 60;
  const TILT_FOV_DEG = 45;
  const panDelta  = (det.cx - 0.5)  * PAN_FOV_DEG;
  const tiltDelta = -(det.cy - 0.38) * TILT_FOV_DEG;  // y down on screen → tilt down
  const ON_TARGET_DEG = 3;
  const onTarget = Math.abs(panDelta) <= ON_TARGET_DEG && Math.abs(tiltDelta) <= ON_TARGET_DEG;
  // Brief green flash whenever the operator first achieves on-target.
  const [aimFlash, setAimFlash] = useState(false);
  const wasOnTargetRef = React.useRef(false);
  useEffect(() => {
    if (onTarget && !wasOnTargetRef.current) {
      setAimFlash(true);
      const id = setTimeout(() => setAimFlash(false), 600);
      wasOnTargetRef.current = true;
      return () => clearTimeout(id);
    }
    if (!onTarget) wasOnTargetRef.current = false;
  }, [onTarget]);

  /** Confidence bucket from vision % → matches the Confidence type. */
  const visionConfidence = (): "Low" | "Medium" | "High" =>
    det.conf >= 80 ? "High" : det.conf >= 55 ? "Medium" : "Low";

  /** Map detection class → sightingType option value. */
  const visionSightingType = (): SightingType => {
    if (det.cls === "Swarm") return "Swarm";
    if (det.cls === "Hostile reconnaissance") return "Hostile reconnaissance";
    return "Single UAS";
  };

  /** Auto-suggested count bucket (one of 1 / 3 / 8 — matches options). */
  const visionCount = (): number => det.count >= 6 ? 8 : det.count >= 2 ? 3 : 1;

  // Drag compass to rotate; vertical drag adjusts pitch.
  const compassRef = React.useRef<HTMLDivElement>(null);
  const onCompassPointerDown = (e: React.PointerEvent) => {
    const startX = e.clientX;
    const startY = e.clientY;
    const startH = heading;
    const startP = pitch;
    const tgt = e.currentTarget as HTMLElement;
    tgt.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      setHeading(((startH + dx * 0.6) % 360 + 360) % 360);
      setPitch(Math.max(-45, Math.min(45, startP - dy * 0.25)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const Q = ACTIVE_QUESTIONS[step] ?? ACTIVE_QUESTIONS[0];
  const isLast = step === ACTIVE_QUESTIONS.length - 1;
  const SRClass = getSpeechRecognition();
  const voiceSupported = !!SRClass;

  // Speak the active question in the operator's chosen language.
  const speakQuestion = React.useCallback(() => {
    if (ttsMuted) return;
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const text = (lang === "HI" && Q.promptHi) ? Q.promptHi : Q.prompt;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "HI" ? "hi-IN" : "en-IN";
      window.speechSynthesis.speak(u);
    } catch { /* no-op */ }
  }, [Q.prompt, Q.promptHi, ttsMuted, lang]);

  useEffect(() => {
    speakQuestion();
    return () => { try { window.speechSynthesis?.cancel(); } catch { /* no-op */ } };
  }, [step, speakQuestion]);

  /** Apply a parsed answer to the draft + stream the enrichment live. */
  const applyAnswer = (val: any) => {
    const d = { ...draft };
    switch (Q.id) {
      case "perception":
        setPerception(val);
        // Persist the declaration in the free-text note prefix so the
        // receiving side knows what the operator could actually sense.
        d.freeTextNote = (() => {
          const stripped = (d.freeTextNote ?? "").replace(/^observed:[^·]+·\s*/i, "");
          const phrase = val === "visual" ? "saw it"
                       : val === "audio"  ? "heard only"
                       : val === "both"   ? "saw and heard"
                       : "uncertain";
          return `observed: ${phrase}${stripped ? " · " + stripped : ""}`;
        })();
        // Audio-only path implies a sound was heard.
        if (val === "audio") d.soundPresent = true;
        break;
      case "sightingType":         d.sightingType = val; break;
      case "confidence":           d.confidence = val; break;
      case "countUas":             d.countUas = val; break;
      case "movementDirection":    d.movementDirection = val; break;
      case "movementPattern":      d.movementPattern = val; break;
      case "altitudeEstimateM":    d.altitudeEstimateM = val; break;
      case "distanceEstimateM":    d.distanceEstimateM = val; break;
      case "speedEstimateKmh":     d.speedEstimateKmh = val; break;
      case "soundPresent":         d.soundPresent = val; break;
      case "payload":              d.payloadSuspicion = val; break;
      case "note":                 d.freeTextNote = val; break;
      // Night-only mappings (folded onto existing SightingReport fields).
      case "soundCharacter":       d.visualLightSignature = `audio: ${val}`; break;
      case "lightSignature":       d.visualLightSignature =
        (d.visualLightSignature ? d.visualLightSignature + " · " : "") + `light: ${val}`; break;
    }
    onChange(d);
    streamEnrich(d);
  };

  /** End the SITREP — either user-triggered or after the last question. */
  const endSitrep = () => {
    streamEnrich(draft);
    setDone(true);
  };

  /** Match a voice transcript to one of the question's options. */
  const matchTranscript = (txt: string): any => {
    const lower = txt.trim().toLowerCase();
    if (!Q.options) return null;
    for (const o of Q.options) {
      if (o.label.toLowerCase() === lower) return o.value;
      for (const a of o.aliases ?? []) {
        if (lower.includes(a)) return o.value;
      }
    }
    return null;
  };

  const startListening = () => {
    if (!voiceSupported) {
      setVoiceErr("Voice input not supported on this device. Tap an option.");
      return;
    }
    setVoiceErr(null);
    setHeard("");
    try {
      const r = new SRClass();
      r.lang = "en-IN";
      r.continuous = false;
      r.interimResults = true;
      r.maxAlternatives = 3;
      r.onstart = () => setListening(true);
      r.onerror = (e: any) => { setVoiceErr(e.error ?? "Voice error"); setListening(false); };
      r.onend = () => setListening(false);
      r.onresult = (e: any) => {
        let txt = "";
        for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
        setHeard(txt);
        const final = e.results[e.results.length - 1].isFinal;
        if (final) {
          if (Q.freeText) {
            applyAnswer(txt.trim());
          } else {
            const v = matchTranscript(txt);
            if (v !== null) {
              applyAnswer(v);
              if (Q.id === "perception") {
                setTimeout(() => setStep(1), 250);
              } else {
                setTimeout(() => goNext(), 250);
              }
            } else {
              setVoiceErr(`Couldn't match "${txt.trim()}" — tap one`);
            }
          }
        }
      };
      r.start();
      recRef.current = r;
    } catch (e) {
      setVoiceErr("Voice unavailable");
      setListening(false);
    }
  };

  const stopListening = () => {
    try { recRef.current?.stop(); } catch { /* no-op */ }
    setListening(false);
  };

  const goNext = () => {
    stopListening();
    setHeard(""); setVoiceErr(null);
    if (isLast) { endSitrep(); return; }
    setStep((s) => Math.min(ACTIVE_QUESTIONS.length - 1, s + 1));
  };
  const goBack = () => {
    stopListening();
    setHeard(""); setVoiceErr(null);
    if (step === 0) {
      // First question: nothing to go back to — end the SITREP (everything
      // answered so far has already been streamed to command).
      endSitrep();
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };
  const skip = () => goNext();

  /** Toggle in-card audio capture — simulated, builds a synthetic audio attachment. */
  const toggleAudioRecord = () => {
    if (recordingAudio) {
      if (recordTimerRef.current) { clearInterval(recordTimerRef.current); recordTimerRef.current = null; }
      const seconds = recordSec;
      setRecordingAudio(false);
      setRecordSec(0);
      const m: MediaAttachment = {
        id: `aud-${Date.now().toString(36)}`,
        kind: "audio",
        status: "captured",
        capturedAtMs: Date.now(),
        bytes: Math.max(8_000, seconds * 4_000),
        caption: `field audio · ${seconds}s`,
      };
      const next = { ...draftRef.current, media: [...draftRef.current.media, m] };
      onChange(next);
      streamEnrich(next);
    } else {
      setRecordingAudio(true);
      setRecordSec(0);
      recordTimerRef.current = setInterval(() => setRecordSec((s) => s + 1), 1000);
    }
  };

  /** Tap-to-lock anywhere in the viewfinder. */
  const onViewfinderTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = (e.clientX - r.left) / r.width;
    const cy = (e.clientY - r.top) / r.height;
    setManualLockAt({ cx, cy });
    setDet((d) => ({ ...d, cx, cy, locked: true, conf: Math.max(d.conf, 78) }));
  };

  const takePhoto = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 220);
    setPhotoTaken(true);
    setFramesSent((n) => n + 1);
    const caption = det.locked
      ? `AI: ${det.cls} · ${Math.round(det.conf)}% · ${det.altM}m AGL · ${det.speedKmh} km/h · brg ${Math.round(heading)}° (${currentBearing})`
      : `Frame · brg ${Math.round(heading)}° · ${zoom}x`;
    const m: MediaAttachment = {
      id: `m-${Math.random().toString(36).slice(2, 8)}`,
      kind: "photo",
      status: "captured",
      capturedAtMs: Date.now(),
      bytes: 240_000,
      caption,
    };
    // Speed + altitude are explicit operator answers (asked as questions),
    // so the camera does NOT auto-fill them on capture.
    const next = { ...draft, media: [...draft.media, m] };
    onChange(next);
    streamEnrich(next);
  };

  useEffect(() => () => {
    try { recRef.current?.stop(); } catch { /* no-op */ }
    try { window.speechSynthesis?.cancel(); } catch { /* no-op */ }
    if (recordTimerRef.current) { clearInterval(recordTimerRef.current); recordTimerRef.current = null; }
  }, []);

  // Current answer (for sticky highlight when user revisits).
  const currentVal = (() => {
    switch (Q.id) {
      case "perception":        return perception;
      case "sightingType":      return draft.sightingType;
      case "confidence":        return draft.confidence;
      case "countUas":          return draft.countUas;
      case "movementDirection": return draft.movementDirection;
      case "movementPattern":   return draft.movementPattern;
      case "altitudeEstimateM": return draft.altitudeEstimateM;
      case "distanceEstimateM": return draft.distanceEstimateM;
      case "speedEstimateKmh":  return draft.speedEstimateKmh;
      case "soundPresent":      return draft.soundPresent;
      case "payload":           return draft.payloadSuspicion;
      case "note":              return draft.freeTextNote;
      default:                  return undefined;
    }
  })();

  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "flex", flexDirection: "column",
      backgroundColor: "#000",
      color: "#fff", fontFamily: FG,
      overflow: "hidden",
    }}>
      {/* === Done overlay (SITREP submitted) =========================== */}
      {done && reportId && (
        <SubmittedOverlay reportId={reportId} onDone={onDone} />
      )}

      {!done && (<>
      {/* === Camera viewfinder (simulated) — tap-to-lock target ====== */}
      <div onClick={onViewfinderTap}
        style={{ position: "absolute", inset: 0, cursor: "crosshair", zIndex: 1 }}>
        <CameraViewfinder photoTaken={photoTaken} zoom={zoom} roll={roll} mode={mode} />
      </div>

      {/* === Auto-detected mode hint (fades after a moment) =========== */}
      {modeHintVisible && (
        <div style={{
          position: "absolute", top: 50, left: "50%",
          transform: "translateX(-50%)", zIndex: 8,
          padding: "8px 12px", borderRadius: 999,
          backgroundColor: "rgba(15,23,42,0.78)",
          border: `1px solid ${mode === "day" ? "rgba(251,191,36,0.55)" : "rgba(96,165,250,0.55)"}`,
          color: mode === "day" ? "#fde68a" : "#bfdbfe",
          fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
          textTransform: "uppercase",
          display: "inline-flex", alignItems: "center", gap: 8,
          backdropFilter: "blur(8px)",
          animation: "eye-hint-fade 2.6s ease forwards",
        }}>
          <span style={{ fontSize: 14 }}>{mode === "day" ? "☀" : "☾"}</span>
          {mode === "day" ? "Day mode" : "Night mode"}
          <span style={{ opacity: 0.65, fontWeight: 500, textTransform: "none" }}>
            · auto
          </span>
        </div>
      )}

      {/* Capture flash */}
      {flash && (
        <div style={{
          position: "absolute", inset: 0,
          backgroundColor: "#fff", opacity: 0.85,
          pointerEvents: "none", zIndex: 5,
        }} />
      )}

      {/* === AI detection overlay — visual in day, audio in night ===== */}
      {mode === "day" && det.visible && (
        <TargetMarker
          det={det}
          heading={heading}
          lat={geoLat + (det.cx - 0.5) * 0.002}
          lng={geoLng + (det.cy - 0.5) * 0.002}
          manual={!!manualLockAt}
        />
      )}
      {mode === "night" && <AudioCueOverlay heading={heading} />}

      {/* === Leave-frame nudge ======================================== */}
      {!done && leaveEdge && (
        <LeaveFrameNudge edge={leaveEdge} onTap={() => {
          setHeading((h) => h + (leaveEdge === "E" ? 20 : leaveEdge === "W" ? -20 : 0));
          setPitch((p) => Math.max(-45, Math.min(45, p + (leaveEdge === "N" ? 10 : leaveEdge === "S" ? -10 : 0))));
        }} />
      )}

      {/* === Compass strip — sits at the top edge directly on camera === */}
      <div ref={compassRef} onPointerDown={onCompassPointerDown}
        style={{
          position: "absolute", top: 12, left: 12, right: 12, height: 30, zIndex: 6,
          cursor: "grab", touchAction: "none", userSelect: "none",
          overflow: "hidden",
        }}>
        <CompassStrip heading={heading} panDelta={panDelta} onTarget={onTarget} />
      </div>

      {/* === Heading bubble hanging below the compass centre =========== */}
      <div style={{
        position: "absolute", top: 46, left: "50%", transform: "translateX(-50%)",
        zIndex: 6, pointerEvents: "none",
      }}>
        <div style={{
          padding: "4px 12px", borderRadius: 999,
          backgroundColor: "rgba(15,23,42,0.78)",
          border: "1px solid rgba(255,255,255,0.18)",
          color: "#FFFFFF",
          fontFamily: FG, fontSize: 12, fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: 0.3,
          boxShadow: "0 2px 6px rgba(0,0,0,0.35)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
        }}>{Math.round(heading)}°</div>
      </div>

      {/* === Vertical pitch ladder on the left edge ==================== */}
      <PitchLadder pitch={pitch} />

      {/* === Aim guidance — bore reticle + 4 directional arrows ======
            No scales, no numbers. The four chevrons around the centre
            crosshair grow + intensify with the delta on each axis, so
            the operator reads "pan more right / tilt more up" at a
            glance. All shape, no copy. */}
      <BoreToTargetLine det={det} panDelta={panDelta} tiltDelta={tiltDelta} />
      <AimReticle onTarget={onTarget} flash={aimFlash} />
      <AimArrows panDelta={panDelta} tiltDelta={tiltDelta} onTarget={onTarget} />

      {/* === Bottom stack — horizontal zoom segment + question card ===
            Both share a single absolute anchor at the bottom of the
            screen so the camera viewfinder above keeps its full height.
            Zoom sits on top, question card below. */}
      <div onClick={(e) => e.stopPropagation()} style={{
        position: "absolute", left: 12, right: 12, bottom: 14, zIndex: 7,
        display: "flex", flexDirection: "column", gap: 8,
      }}>
      {/* Horizontal zoom — iOS-style floating chips. No shared container.
       *  Active step is a filled dark circle with the accent value
       *  ("1×"); inactive steps are just floating white numerals. */}
      <div style={{
        alignSelf: "center",
        display: "inline-flex", alignItems: "center",
        gap: 20,
      }}>
        {ZOOM_STEPS.map((z, i) => {
          const active = i === zoomIdx;
          const label = z < 1 ? z.toString().replace(/^0/, "") : String(z);
          return (
            <button key={z} onClick={() => setZoomIdx(i)}
              style={{
                width: active ? 38 : 28,
                height: active ? 38 : 28,
                padding: 0, borderRadius: "50%",
                border: "none", cursor: "pointer", flexShrink: 0,
                backgroundColor: active ? "rgba(15,23,42,0.72)" : "transparent",
                color: active ? "#FACC15" : "#FFFFFF",
                fontFamily: FG,
                fontSize: active ? 13 : 12,
                fontWeight: 800, letterSpacing: 0.2,
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                textShadow: active ? "none" : "0 1px 2px rgba(0,0,0,0.7)",
                backdropFilter: active ? "blur(10px)" : "none",
                WebkitBackdropFilter: active ? "blur(10px)" : "none",
                transition: "width 120ms, height 120ms",
                lineHeight: 1,
              }}>
              {active ? <>{label}<span style={{ fontWeight: 700 }}>×</span></> : label}
            </button>
          );
        })}
      </div>

      <div style={{
        position: "relative",
        boxSizing: "border-box",
        padding: "20px 20px 20px",
        borderRadius: 2,
        backgroundColor: "#FFFFFF",
        // 2 px solid black hairline outside the card — reads as a hard
        // edge in bright sunlight (no fuzzy translucent border).
        border: "2px solid #0F172A",
        boxShadow:
          "0 2px 4px rgba(15,23,42,0.08)," +
          "0 16px 36px rgba(15,23,42,0.18)," +
          "0 32px 64px rgba(15,23,42,0.10)",
        display: "flex", flexDirection: "column", gap: 16,
        color: "#0F172A", fontFamily: FG,
        overflow: "hidden",
      }}>
        {/* Solid progress bar at the very top edge of the card */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 4,
          backgroundColor: "#E4E7EC",
        }}>
          <div style={{
            width: `${Math.round(((step + 1) / ACTIVE_QUESTIONS.length) * 100)}%`,
            height: "100%", backgroundColor: "#0F172A",
            transition: "width 280ms ease",
          }} />
        </div>

        {/* Top row — step indicator + optional pill + close */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          marginTop: 4,
        }}>
          <span style={{
            fontSize: 12, fontWeight: 900, letterSpacing: 1.4,
            color: "#0F172A", textTransform: "uppercase",
            fontVariantNumeric: "tabular-nums",
            padding: "4px 8px", borderRadius: 2,
            backgroundColor: "#0F172A11",
            border: "1.5px solid #0F172A",
          }}>
            STEP {String(step + 1).padStart(2, "0")} / {String(ACTIVE_QUESTIONS.length).padStart(2, "0")}
          </span>
          <span style={{ flex: 1 }} />
          {Q.optional && (
            <span style={{
              fontSize: 12, fontWeight: 800, letterSpacing: 0.8,
              textTransform: "uppercase", color: "#475467",
              padding: "4px 8px", borderRadius: 2,
              border: "1.5px solid #98A2B3",
            }}>Optional</span>
          )}
          <button onClick={endSitrep} aria-label="Close question panel"
            style={{
              width: 36, height: 36, padding: 0, borderRadius: 2,
              border: "1.5px solid #0F172A", backgroundColor: "#FFFFFF",
              color: "#0F172A", cursor: "pointer",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
            <XIcon size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Prompt — heavy display weight, sun-glare legible */}
        <div style={{
          fontSize: 28, fontWeight: 900, color: "#0F172A",
          lineHeight: 1.1, letterSpacing: -0.6,
          marginTop: 4,
        }}>
          {tPrompt(Q)}
        </div>

        {/* Input region — slider | options | free-text */}
        {Q.slider ? (
          <RangeSlider
            min={Q.slider.min} max={Q.slider.max} step={Q.slider.step ?? 1}
            ticks={Q.slider.ticks} unit={Q.slider.unit}
            value={typeof currentVal === "number" ? currentVal : Q.slider.default ?? Q.slider.min}
            onChange={(v) => applyAnswer(v)}
            onCommit={() => { if (!Q.optional) setTimeout(() => goNext(), 400); }}
          />
        ) : Q.options ? (
          Q.id === "movementDirection" ? (
            <CompassKeypad
              options={Q.options}
              currentVal={currentVal}
              onPick={(v) => { applyAnswer(v); setTimeout(() => goNext(), 180); }}
              tLabel={tLabel}
            />
          ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 8,
          }}>
            {Q.options.map((o) => {
              const active = currentVal === o.value;
              return (
                <button key={String(o.value)}
                  onClick={() => {
                    applyAnswer(o.value);
                    if (Q.id === "perception") {
                      setTimeout(() => setStep(1), 180);
                    } else {
                      setTimeout(() => goNext(), 180);
                    }
                  }}
                  style={{
                    width: "100%",
                    minHeight: 64,
                    padding: "16px 20px",
                    borderRadius: 2,
                    cursor: "pointer",
                    // Solid 2 px black border on every answer well — same
                    // visual weight as the card itself; active state adds a
                    // soft outer ring without changing the fill.
                    border: "2px solid #0F172A",
                    backgroundColor: active ? "#0F172A" : "#FFFFFF",
                    color: active ? "#FFFFFF" : "#0F172A",
                    fontFamily: FG,
                    fontSize: 20,
                    fontWeight: 900, letterSpacing: 0.6,
                    textTransform: "uppercase",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    lineHeight: 1.1,
                    boxShadow: active
                      ? "0 0 0 4px rgba(15,23,42,0.12), 0 6px 16px rgba(15,23,42,0.25)"
                      : "0 2px 6px rgba(15,23,42,0.10)",
                    transition: "background-color 120ms ease, box-shadow 140ms ease",
                  }}>
                  {tLabel(o)}
                </button>
              );
            })}
          </div>
          )
        ) : null}

        {Q.freeText && (
          <textarea value={typeof currentVal === "string" ? currentVal : ""}
            onChange={(e) => applyAnswer(e.target.value)}
            placeholder="Type a note…"
            rows={3}
            style={{
              width: "100%", boxSizing: "border-box",
              padding: "12px 12px", borderRadius: 2,
              border: "1px solid #E4E7EC",
              backgroundColor: "#FFFFFF",
              color: "#101828",
              fontFamily: FG, fontSize: 14, outline: "none",
              resize: "none",
            }} />
        )}

        {/* Action row — only rendered when there is at least one button
            (option questions auto-advance and don't need any chrome). */}
        {(Q.optional || Q.freeText || Q.slider) && (
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ flex: 1 }} />

          {Q.optional && (
            <button onClick={skip} style={{
              height: 44, padding: "0 16px", borderRadius: 2,
              border: "1px solid #E4E7EC", backgroundColor: "#FFFFFF",
              color: "#475467", cursor: "pointer", flexShrink: 0,
              fontFamily: FG, fontSize: 14, fontWeight: 500,
            }}>Skip</button>
          )}

          {/* Next/Submit — only shown for free-text or slider, since
              tap on options auto-advances. */}
          {(Q.freeText || Q.slider) && (
            <button
              onClick={() => {
                if (Q.id === "perception" && perception != null) { setStep(1); return; }
                goNext();
              }}
              aria-label={isLast ? "Submit" : "Next"}
              style={{
                minWidth: 88, height: 44, padding: "0 20px", borderRadius: 2,
                border: "none", cursor: "pointer", flexShrink: 0,
                backgroundColor: "#0f172a", color: "#FFFFFF",
                fontFamily: FG, fontSize: 14, fontWeight: 500,
                display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}>
              {isLast ? <><Send size={14} /> Submit</> : <>Next <ChevronRight size={16} /></>}
            </button>
          )}
        </div>
        )}
      </div>
      </div>

      {/* keyframes for animated bits */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scaleY(0.4); opacity: 0.6; }
          50%      { transform: scaleY(1.0); opacity: 1; }
        }
        @keyframes eye-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.25; }
        }
        @keyframes audio-pulse {
          0%   { transform: scale(0.6); opacity: 0.85; }
          100% { transform: scale(2.6); opacity: 0; }
        }
        @keyframes pan-pulse {
          0%, 100% { opacity: var(--o, 0.4); transform: translate(-50%, -50%) rotate(var(--r, 0deg)) scale(0.92); }
          50%      { opacity: 1;             transform: translate(-50%, -50%) rotate(var(--r, 0deg)) scale(1.05); }
        }
        @keyframes eye-hint-fade {
          0%   { opacity: 0; transform: translate(-50%, -4px); }
          12%  { opacity: 1; transform: translate(-50%, 0); }
          78%  { opacity: 1; }
          100% { opacity: 0; transform: translate(-50%, -4px); }
        }
      `}</style>
      </>)}
    </div>
  );
}

/** A faux camera feed — dark gradient + grid + reticle so the operator
 *  reads the surface as "this IS the camera." */
function CameraViewfinder({ photoTaken, zoom = 1, roll = 0, mode = "day" }: { photoTaken: boolean; zoom?: number; roll?: number; mode?: "day" | "night" }) {
  // Visual scale: 1x = 1, capped subtle scale up so the grid still fits
  const scale = 1 + (zoom - 1) * 0.08;
  // Day mode uses a real sky photograph as the camera feed so the operator
  // sees a believable scene (the drone sprite is rendered separately inside
  // TargetMarker at the detection location). Night mode keeps the
  // near-black gradient — a real sensor at night looks like that.
  const bgDay = `
    linear-gradient(180deg, rgba(11,18,36,0.10) 0%, rgba(2,6,23,0.55) 100%),
    url("https://images.unsplash.com/photo-1583416750470-965b2707b355?auto=format&fit=crop&w=720&q=80")
  `;
  const bgNight = `
    radial-gradient(120% 90% at 50% 38%, #0a0d14 0%, #050608 60%, #000 100%),
    linear-gradient(180deg, #050608 0%, #000 100%)
  `;
  return (
    <div style={{
      position: "absolute", inset: 0,
      transform: `scale(${scale}) rotate(${roll * 0.15}deg)`,
      transformOrigin: "50% 38%",
      background: mode === "night" ? bgNight : bgDay,
      backgroundSize: mode === "night" ? "auto" : "cover",
      backgroundPosition: "center",
    }}>
      {/* Rule-of-thirds grid */}
      <svg viewBox="0 0 360 800" preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18 }}>
        <line x1="120" y1="0"   x2="120" y2="800" stroke="#fff" strokeWidth="0.5" />
        <line x1="240" y1="0"   x2="240" y2="800" stroke="#fff" strokeWidth="0.5" />
        <line x1="0"   y1="266" x2="360" y2="266" stroke="#fff" strokeWidth="0.5" />
        <line x1="0"   y1="533" x2="360" y2="533" stroke="#fff" strokeWidth="0.5" />
      </svg>

      {/* Corner brackets */}
      {[
        { top: 70,  left: 14,  rot: 0   },
        { top: 70,  right: 14, rot: 90  },
        { bottom: 240, left: 14,  rot: 270 },
        { bottom: 240, right: 14, rot: 180 },
      ].map((p, i) => (
        <span key={i} style={{
          position: "absolute",
          ...(("top"    in p) ? { top:    p.top    } : {}),
          ...(("bottom" in p) ? { bottom: p.bottom } : {}),
          ...(("left"   in p) ? { left:   p.left   } : {}),
          ...(("right"  in p) ? { right:  p.right  } : {}),
          width: 18, height: 18,
          borderTop: "2px solid rgba(255,255,255,0.6)",
          borderLeft: "2px solid rgba(255,255,255,0.6)",
          transform: `rotate(${p.rot}deg)`,
        }} />
      ))}

      {/* Photo-taken thumbnail badge */}
      {photoTaken && (
        <div style={{
          position: "absolute", left: 12, bottom: 240,
          width: 44, height: 44, borderRadius: 4,
          border: "2px solid #fff",
          background: "linear-gradient(135deg, #475569, #1e293b)",
        }} />
      )}
    </div>
  );
}

const smartChipSty: React.CSSProperties = {
  marginTop: 8, padding: "8px 12px", borderRadius: 999,
  border: "1px solid rgba(16,185,129,0.55)",
  backgroundColor: "rgba(16,185,129,0.18)",
  color: "#a7f3d0", cursor: "pointer",
  fontFamily: FG, fontSize: 12, fontWeight: 700,
  display: "inline-flex", alignItems: "center", gap: 8,
};

/** Glass chip — transparent dark capsule that sits directly on the camera
 *  feed. Tinted backgrounds (red/amber/etc.) keep the chip readable in sun
 *  glare without a solid white bar. */
function glassChip(tint = "rgba(15,23,42,0.55)"): React.CSSProperties {
  return {
    display: "inline-flex", alignItems: "center", gap: 4,
    height: 26, padding: "0 8px", borderRadius: 999,
    backgroundColor: tint,
    border: "1px solid rgba(255,255,255,0.22)",
    color: "#FFFFFF",
    fontFamily: FG, fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
    textShadow: "0 1px 1.5px rgba(0,0,0,0.55)",
    boxShadow: "0 2px 6px rgba(0,0,0,0.35)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    flexShrink: 0,
    textTransform: "uppercase",
  };
}
// Legacy alias — keeps any older callers compiling.
const hudChip = glassChip;

/** Network status — a small bars graph + ONLINE/WEAK/OFFLINE label. */
function NetworkChip({ connection }: { connection: "Online" | "Weak" | "Offline" }) {
  const tint = connection === "Online" ? "#10b981"
             : connection === "Weak"   ? "#f59e0b"
             : "#ef4444";
  const bars = connection === "Online" ? 3 : connection === "Weak" ? 2 : 0;
  return (
    <div style={hudChip(`${tint}55`)} title={`Network · ${connection}`}>
      <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 1.5, height: 11 }}>
        {[4, 7, 10].map((h, i) => (
          <span key={i} style={{
            width: 2.5, height: h, borderRadius: 1,
            backgroundColor: i < bars ? tint : "#E4E7EC",
          }} />
        ))}
      </span>
      <span style={{ color: tint, fontWeight: 600 }}>{connection.toUpperCase()}</span>
    </div>
  );
}

/** Network strength — glass pill with just the 3 signal bars, no text.
 *  Colour signals state (green / amber / red); height of inactive bars
 *  ghosts in at low opacity so the pill still reads as a "signal" glyph
 *  even when offline. */
function NetworkBarsChip({ connection }: { connection: "Online" | "Weak" | "Offline" }) {
  const tint = connection === "Online" ? "#22c55e"
             : connection === "Weak"   ? "#f59e0b"
             : "#ef4444";
  const bars = connection === "Online" ? 3 : connection === "Weak" ? 2 : 0;
  return (
    <div style={{ ...glassChip(), padding: "0 8px" }} title={`Network · ${connection}`}>
      <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 4, height: 12 }}>
        {[5, 8, 11].map((h, i) => (
          <span key={i} style={{
            width: 2.5, height: h, borderRadius: 1,
            backgroundColor: i < bars ? tint : "rgba(255,255,255,0.35)",
          }} />
        ))}
      </span>
    </div>
  );
}

/** Elapsed timer — counts up from the SITREP start. */
function ElapsedChip({ startMs }: { startMs: number }) {
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const secs = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
  const mm = Math.floor(secs / 60);
  const ss = secs % 60;
  return (
    <div style={hudChip()} title="Elapsed since report started">
      <Clock size={11} />
      <span style={{ fontVariantNumeric: "tabular-nums" }}>
        {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
      </span>
    </div>
  );
}

const ghostNavSty: React.CSSProperties = {
  height: 40, minWidth: 40, padding: "0 12px", borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.16)",
  backgroundColor: "rgba(255,255,255,0.06)",
  color: "#fff", cursor: "pointer", flexShrink: 0,
  fontFamily: FG, fontSize: 12, fontWeight: 600,
  display: "inline-flex", alignItems: "center", justifyContent: "center",
};

function IconBtn({ children, onClick, ariaLabel }: {
  children: React.ReactNode; onClick: () => void; ariaLabel?: string;
}) {
  return (
    <button onClick={onClick} aria-label={ariaLabel} style={{
      width: 32, height: 32, borderRadius: 2, padding: 0, flexShrink: 0,
      backgroundColor: "rgba(15,23,42,0.65)",
      border: "1px solid rgba(255,255,255,0.18)",
      color: "#fff", cursor: "pointer",
      display: "inline-flex", alignItems: "center", justifyContent: "center",
    }}>{children}</button>
  );
}

function SmartFill({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      marginTop: 8, padding: "8px 12px", borderRadius: 2,
      border: "1px solid #10b98155",
      backgroundColor: "#10b98112",
      color: "#047857", cursor: "pointer",
      fontFamily: FG, fontSize: 12, fontWeight: 700,
      display: "inline-flex", alignItems: "center", gap: 8,
    }}>{label}</button>
  );
}

const lightIconBtnSty: React.CSSProperties = {
  width: 28, height: 28, padding: 0, borderRadius: 2,
  border: "1px solid #E4E7EC",
  backgroundColor: "#FFFFFF",
  color: "#101828", cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center",
};

/** Target marker — corner-bracketed bounding box + glassy telemetry chip.
 *  Replaces the older DetectionOverlay; shows distance/class/speed/lat-lng/
 *  altitude/heading and pulses on manual lock. */
function TargetMarker({ det, heading, lat, lng, manual }: {
  det: {
    visible: boolean; cx: number; cy: number; w: number; h: number;
    conf: number; cls: string; count: number;
    speedKmh: number; altM: number; locked: boolean;
  };
  heading: number;
  lat: number;
  lng: number;
  manual: boolean;
}) {
  // Target reticle is a fixed, perfect square anchored at the centre of
  // the viewfinder — no longer driven by det.cx/cy or any state machine.
  // The detection still updates the chip's heading / geo / speed / alt
  // values, but the framing brackets stay put. Fixed pixel size keeps it
  // perfectly square regardless of viewfinder aspect ratio.
  const SQUARE_PX = 160;
  // Single accent — the prior amber "scanning" tone, kept as the lone
  // marker colour now that the locked / locking states are gone.
  const color = "#fbbf24";
  const bracketLen = 14;
  // With the target square now anchored at 28 % of the viewfinder there
  // is enough room below it before the question card starts, so the
  // chip sits below by default (keeps the top compass area clear).
  const placeBelow = true;
  return (
    <>
      <div style={{
        position: "absolute",
        // Anchor the square at the centre of the camera space *above*
        // the question card (≈ 28 % of the viewfinder), not at the full
        // viewfinder centre. This keeps the target visually balanced no
        // matter how tall the bottom question panel grows.
        left: "50%", top: "28%",
        width: SQUARE_PX, height: SQUARE_PX,
        transform: "translate(-50%, -50%)",
        zIndex: 5,
        // Crisp solid square — perfectly centred, no rounding, no dashes.
        border: `2px solid ${color}`,
        borderRadius: 0,
        boxShadow: manual
          ? `0 0 18px ${color}99, inset 0 0 0 1px ${color}66`
          : "none",
        pointerEvents: "none",
      }}>
        {/* 4 corner brackets — longer + thicker */}
        {(["tl","tr","bl","br"] as const).map((c) => (
          <span key={c} style={{
            position: "absolute",
            ...(c.includes("t") ? { top: -2 } : { bottom: -2 }),
            ...(c.includes("l") ? { left: -2 } : { right: -2 }),
            width: bracketLen, height: bracketLen,
            borderTop:    c.includes("t") ? `3px solid ${color}` : "none",
            borderBottom: c.includes("b") ? `3px solid ${color}` : "none",
            borderLeft:   c.includes("l") ? `3px solid ${color}` : "none",
            borderRight:  c.includes("r") ? `3px solid ${color}` : "none",
          }} />
        ))}
        {/* Centre cross */}
        <span style={{
          position: "absolute", top: "50%", left: "50%",
          width: 10, height: 1.5, backgroundColor: color,
          transform: "translate(-50%, -50%)",
        }} />
        <span style={{
          position: "absolute", top: "50%", left: "50%",
          width: 1.5, height: 10, backgroundColor: color,
          transform: "translate(-50%, -50%)",
        }} />

        {/* Floating telemetry chip — clean, minimal: HDG / GEO / SPD /
            ALT only. No state pill, no confidence (the previous LOCKED /
            LOCKING / SCANNING progression has been removed). */}
        <div style={{
          position: "absolute",
          ...(placeBelow ? { top: "calc(100% + 10px)" } : { bottom: "calc(100% + 10px)" }),
          left: "50%", transform: "translateX(-50%)",
          minWidth: 156, padding: "8px 12px",
          borderRadius: 2,
          backgroundColor: "rgba(8,12,24,0.78)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.45)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          color: "#fff", fontFamily: FG,
          fontVariantNumeric: "tabular-nums",
          display: "flex", flexDirection: "column", gap: 4,
          pointerEvents: "none",
        }}>
          {[
            { k: "HDG", v: `${String(Math.round(heading)).padStart(2, "0")}°${hdgCardinal(heading)}` },
            { k: "GEO", v: `${lat.toFixed(4)}, ${lng.toFixed(4)}` },
            { k: "SPD", v: `${Math.round(det.speedKmh)}km/hr` },
            { k: "ALT", v: `${Math.round(det.altM)}m/AGL` },
          ].map((r) => (
            <div key={r.k} style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{
                fontFamily: FG,
                fontSize: 12, fontWeight: 800, letterSpacing: 0.8,
                color: "rgba(255,255,255,0.78)", textTransform: "uppercase",
                minWidth: 26,
              }}>{r.k}</span>
              <span style={{
                fontFamily: FG,
                fontSize: 12, fontWeight: 700, letterSpacing: 0.15,
                color: "#FFFFFF",
              }}>{r.v}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/** Vertical pitch ladder — left edge of the viewfinder. Mirrors the
 *  compass strip's visual language: no track / no rail, just white
 *  ticks + labels with a soft black halo, and a small dark capsule for
 *  the current value. Bottom anchored above the question card so it
 *  never overlaps. */
function PitchLadder({ pitch }: { pitch: number }) {
  const MIN = -90;
  const MAX = 90;
  const clamped = Math.max(MIN, Math.min(MAX, pitch));
  const ticks: Array<{ v: number; major: boolean; label?: string }> = [];
  for (let v = MIN; v <= MAX; v += 15) {
    const isAnchor = v === -90 || v === 0 || v === 90;
    ticks.push({ v, major: isAnchor, label: isAnchor ? `${v}` : undefined });
  }
  const yOf = (v: number) => `${((MAX - v) / (MAX - MIN)) * 100}%`;
  return (
    <div style={{
      position: "absolute",
      // Sits between the compass and the bottom card stack. Bottom is
      // sized to clear the tallest possible question panel — a 4-row
      // stack (Speed / Distance / Movement) is ~248 px tall, plus card
      // chrome (~80 px) and the zoom row + gaps (~52 px) — so the
      // ladder never bleeds into the question card.
      top: 92, bottom: 420, left: 12, width: 32,
      zIndex: 6, pointerEvents: "none",
    }}>
      {/* Ticks — same white + black halo as the compass tape */}
      {ticks.map((t) => (
        <React.Fragment key={t.v}>
          <span style={{
            position: "absolute", top: yOf(t.v), left: 0,
            width: t.major ? 12 : 6,
            height: t.major ? 2 : 1,
            backgroundColor: t.major ? "#FFFFFF" : "rgba(255,255,255,0.65)",
            boxShadow: t.major ? "0 0 4px rgba(0,0,0,0.55)" : "none",
            transform: "translateY(-50%)",
          }} />
          {t.label && (
            <span style={{
              position: "absolute", top: yOf(t.v), left: 16,
              transform: "translateY(-50%)",
              fontFamily: FG, fontSize: 12, fontWeight: 800,
              color: "#FFFFFF", letterSpacing: 0.4,
              textShadow: "0 1px 2px rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.55)",
            }}>{t.label}</span>
          )}
        </React.Fragment>
      ))}
      {/* Current pitch — small dark capsule sitting just to the right
       *  of the ticks, identical to the compass heading bubble. */}
      <div style={{
        position: "absolute",
        top: yOf(clamped), left: 14,
        transform: "translateY(-50%)",
        padding: "4px 12px", borderRadius: 999,
        backgroundColor: "rgba(15,23,42,0.78)",
        border: "1px solid rgba(255,255,255,0.18)",
        color: "#FFFFFF",
        fontFamily: FG, fontSize: 12, fontWeight: 700,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: 0.3,
        boxShadow: "0 2px 6px rgba(0,0,0,0.35)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        whiteSpace: "nowrap",
      }}>{Math.round(clamped)}°</div>
    </div>
  );
}

/** 8-way compass keypad — each direction sits in its own 3×3 grid cell
 *  so it reads as a real compass rose. Centre cell shows a tiny "·"
 *  glyph as the visual anchor. */
function CompassKeypad({
  options, currentVal, onPick, tLabel,
}: {
  options: { label: string; labelHi?: string; value: string | number | boolean; aliases?: string[] }[];
  currentVal: any;
  onPick: (v: string | number | boolean) => void;
  tLabel: (o: { label: string; labelHi?: string }) => string;
}) {
  // Map every cardinal/intercardinal to a (col, row) on a 3×3 grid.
  // The centre cell hosts the "Not Sure" option when present.
  const POS: Record<string, { col: number; row: number }> = {
    NW: { col: 1, row: 1 }, N: { col: 2, row: 1 }, NE: { col: 3, row: 1 },
    W:  { col: 1, row: 2 }, unsure: { col: 2, row: 2 }, E:  { col: 3, row: 2 },
    SW: { col: 1, row: 3 }, S: { col: 2, row: 3 }, SE: { col: 3, row: 3 },
  };
  const hasUnsure = options.some((o) => String(o.value) === "unsure");
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gridTemplateRows: "repeat(3, 56px)",
      gap: 8,
    }}>
      {options.map((o) => {
        const pos = POS[String(o.value)];
        if (!pos) return null;
        const active = currentVal === o.value;
        const isCenter = String(o.value) === "unsure";
        return (
          <button key={String(o.value)}
            onClick={() => onPick(o.value)}
            style={{
              gridColumn: pos.col, gridRow: pos.row,
              minHeight: 60,
              padding: "12px 4px",
              borderRadius: 2, cursor: "pointer",
              border: "2px solid #0F172A",
              backgroundColor: active ? "#0F172A" : "#FFFFFF",
              color: active ? "#FFFFFF" : (isCenter ? "#475467" : "#0F172A"),
              fontFamily: FG,
              fontSize: isCenter ? 11 : 18,
              fontWeight: isCenter ? 800 : 900,
              letterSpacing: isCenter ? 0.5 : 0.6,
              textTransform: "uppercase",
              display: "flex", alignItems: "center", justifyContent: "center",
              lineHeight: 1.1,
              textAlign: "center",
              boxShadow: active
                ? "0 0 0 4px rgba(15,23,42,0.12), 0 6px 16px rgba(15,23,42,0.25)"
                : "0 2px 6px rgba(15,23,42,0.10)",
              transition: "background-color 120ms ease, box-shadow 140ms ease",
            }}>
            {tLabel(o)}
          </button>
        );
      })}
      {/* Centre anchor — visual hub when no "Not Sure" option is provided */}
      {!hasUnsure && (
        <div style={{
          gridColumn: 2, gridRow: 2,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#98A2B3",
          fontFamily: FG, fontSize: 24, fontWeight: 700,
          userSelect: "none",
        }}>·</div>
      )}
    </div>
  );
}

/** Module-scope helper — 8-point cardinal direction from a heading.
 *  CameraReportScreen has a closure-scoped version too; this duplicate
 *  exists so helpers outside that component (TargetMarker etc.) can
 *  format headings without prop-threading. */
function hdgCardinal(deg: number): "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW" {
  const d = ((Math.round(deg) % 360) + 360) % 360;
  if (d <  22.5) return "N";
  if (d <  67.5) return "NE";
  if (d < 112.5) return "E";
  if (d < 157.5) return "SE";
  if (d < 202.5) return "S";
  if (d < 247.5) return "SW";
  if (d < 292.5) return "W";
  if (d < 337.5) return "NW";
  return "N";
}

/** Quadcopter silhouette — fills the detection box so the framed area
 *  looks like an actual drone in the sky rather than empty space. Pure
 *  SVG, no external asset. */
function DroneSprite() {
  return (
    <svg
      viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"
      style={{
        position: "absolute", inset: "8%",
        width: "84%", height: "84%",
        pointerEvents: "none",
        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.55))",
      }}>
      {/* Arms (X-frame) */}
      <line x1="22" y1="22" x2="78" y2="78" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
      <line x1="78" y1="22" x2="22" y2="78" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
      {/* Central body */}
      <rect x="38" y="38" width="24" height="24" rx="3"
        fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="42" y="42" width="16" height="10" rx="1.5" fill="#334155" />
      {/* Camera lens / payload */}
      <circle cx="50" cy="58" r="3.2" fill="#020617" stroke="#475569" strokeWidth="0.8" />
      {/* Rotors — translucent discs (motion blur) */}
      {[
        { cx: 22, cy: 22 },
        { cx: 78, cy: 22 },
        { cx: 22, cy: 78 },
        { cx: 78, cy: 78 },
      ].map((r, i) => (
        <g key={i}>
          <circle cx={r.cx} cy={r.cy} r="11"
            fill="rgba(15,23,42,0.18)" stroke="rgba(15,23,42,0.55)" strokeWidth="1" />
          <circle cx={r.cx} cy={r.cy} r="2" fill="#0f172a" />
        </g>
      ))}
    </svg>
  );
}

/** RangeSlider — track + thumb + tick labels, used for numeric questions. */
function RangeSlider({ min, max, step = 1, value, ticks, unit, onChange, onCommit }: {
  min: number; max: number; step?: number; value: number;
  ticks: { v: number; label: string }[];
  unit?: string;
  onChange: (v: number) => void;
  onCommit?: (v: number) => void;
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div style={{
      position: "relative", height: 56, width: "100%", padding: "16px 4px 0",
      boxSizing: "border-box",
    }}>
      {/* Value bubble */}
      <div style={{
        position: "absolute", top: 0, left: `calc(${pct}% )`,
        transform: "translateX(-50%)",
        padding: "4px 8px", borderRadius: 2,
        backgroundColor: "#0f172a", color: "#FFFFFF",
        fontFamily: FG, fontSize: 12, fontWeight: 700,
        fontVariantNumeric: "tabular-nums",
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}>{value}{unit ?? ""}</div>
      {/* Track */}
      <div style={{
        position: "absolute", left: 4, right: 4, top: 28, height: 4,
        borderRadius: 999, backgroundColor: "#E4E7EC",
      }}>
        <div style={{
          position: "absolute", left: 0, top: 0, height: "100%",
          width: `${pct}%`, borderRadius: 999, backgroundColor: "#0f172a",
        }} />
      </div>
      {/* Ticks */}
      {ticks.map((t) => {
        const tx = ((t.v - min) / (max - min)) * 100;
        return (
          <React.Fragment key={t.v}>
            <span style={{
              position: "absolute", left: `calc(${tx}% + 4px)`,
              top: 22, transform: "translateX(-50%)",
              width: 1, height: 5,
              backgroundColor: "#98A2B3",
            }} />
            <span style={{
              position: "absolute", left: `calc(${tx}% + 4px)`,
              top: 38, transform: "translateX(-50%)",
              fontSize: 12, fontWeight: 700,
              letterSpacing: 0.4, textTransform: "uppercase",
              color: "#475467",
              whiteSpace: "nowrap", pointerEvents: "none",
            }}>{t.label}</span>
          </React.Fragment>
        );
      })}
      {/* Thumb */}
      <div style={{
        position: "absolute", top: 18, left: `calc(${pct}% )`,
        transform: "translateX(-50%)",
        width: 22, height: 22, borderRadius: 999,
        backgroundColor: "#FFFFFF",
        border: "2px solid #0f172a",
        boxShadow: "0 2px 4px rgba(15,23,42,0.20)",
        pointerEvents: "none",
      }} />
      {/* Hidden native range for accessibility/input */}
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={() => onCommit?.(value)}
        onKeyUp={() => onCommit?.(value)}
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          margin: 0, padding: 0, opacity: 0, cursor: "pointer",
        }} />
    </div>
  );
}

/* =====================================================================
   AIM GUIDANCE — two-axis bore + scales
   ===================================================================== */

/** Centre bore reticle — fixed crosshair representing where the camera
 *  is currently pointing. Pulses green when the camera achieves
 *  on-target (deltas under threshold). */
function AimReticle({ onTarget, flash }: { onTarget: boolean; flash: boolean }) {
  const stroke = flash ? "#10b981" : onTarget ? "#10b981" : "#FFFFFF";
  const dot = flash ? "#10b981" : onTarget ? "#10b981" : "rgba(255,255,255,0.95)";
  return (
    <div style={{
      position: "absolute", top: "28%", left: "50%",
      width: 28, height: 28,
      transform: "translate(-50%, -50%)",
      zIndex: 5, pointerEvents: "none",
      filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.45))",
      transition: "opacity 240ms ease",
    }}>
      {/* Four L-shaped corner ticks */}
      {([["t","l"],["t","r"],["b","l"],["b","r"]] as const).map(([v, h]) => (
        <React.Fragment key={`${v}${h}`}>
          <span style={{
            position: "absolute",
            ...(v === "t" ? { top: 0 } : { bottom: 0 }),
            ...(h === "l" ? { left: 0 } : { right: 0 }),
            width: 8, height: 1.5, backgroundColor: stroke,
          }} />
          <span style={{
            position: "absolute",
            ...(v === "t" ? { top: 0 } : { bottom: 0 }),
            ...(h === "l" ? { left: 0 } : { right: 0 }),
            width: 1.5, height: 8, backgroundColor: stroke,
          }} />
        </React.Fragment>
      ))}
      {/* Centre dot */}
      <span style={{
        position: "absolute", top: "50%", left: "50%",
        width: 4, height: 4, borderRadius: 2,
        backgroundColor: dot,
        transform: "translate(-50%, -50%)",
        boxShadow: flash ? "0 0 14px #10b981" : "none",
        transition: "background-color 240ms, box-shadow 240ms",
      }} />
    </div>
  );
}

/** Right-edge vertical pitch ladder. Shows camera's current pitch (white
 *  bar at the centre by construction) and the pitch the camera needs to
 *  reach (accent bar offset by tiltDelta). Fades out on-target. */
/** AimArrows — four directional chevrons around the bore reticle. One
 *  per direction (up / down / left / right). Each chevron's distance
 *  from centre + scale + opacity scales with the delta on that axis,
 *  so the operator reads "more pan right" or "more tilt up" purely by
 *  shape and intensity. No numbers, no track, no scale. */
/** Aim indicator — game-style swoosh. A tapered amber arc sweeps
 *  around the bore and flares into a chunky triangle head at its tip,
 *  drawn as a single continuous path so the arc and arrow read as one
 *  shape. A second softer copy underneath provides the glow. */
function AimArrows({ panDelta, tiltDelta, onTarget }: {
  panDelta: number; tiltDelta: number; onTarget: boolean;
}) {
  // Combined off-axis magnitude (degrees) and screen-space angle (deg
  // where 0 = right, 90 = down, -90 = up). tilt > 0 means "need to tilt
  // up", which on screen is -y.
  const mag = Math.hypot(panDelta, tiltDelta);
  // Always-on indicator — even when the bore is centred on the target,
  // the arrow stays visible so the operator sees a constant cue. Only
  // the rotation updates; opacity is held high.
  void onTarget;
  const ang = (Math.atan2(-tiltDelta, panDelta) * 180) / Math.PI;
  // Normalised intensity 0..1 around 25° off-axis.
  const intensity = Math.max(0, Math.min(1, mag / 25));

  // Geometry — the SVG sits in its own viewport rotated by `ang` so the
  // arrow always points toward the target. The arc is symmetric around
  // angle 0 (the direction of travel), so the triangle naturally sits
  // at the centre of the half-circle.
  const R       = 58 + intensity * 12;       // mid-line radius of the arc
  const W       = 9;                          // arc thickness
  const SPAN    = 65 * Math.PI / 180;         // half-angle each side of centre
  const TIP_OFF = 26 + intensity * 8;         // triangle reach past the arc
  const TIP_W   = 20 + intensity * 6;         // triangle half-width
  const outerR  = R + W * 0.5;
  const innerR  = R - W * 0.5;

  // Arc endpoints — outer and inner ring at ±SPAN.
  const o0 = { x: outerR * Math.cos(-SPAN), y: outerR * Math.sin(-SPAN) };
  const o1 = { x: outerR * Math.cos( SPAN), y: outerR * Math.sin( SPAN) };
  const i0 = { x: innerR * Math.cos(-SPAN), y: innerR * Math.sin(-SPAN) };
  const i1 = { x: innerR * Math.cos( SPAN), y: innerR * Math.sin( SPAN) };

  // Half-ring (filled arc body) — outer from -SPAN → +SPAN, then back
  // along the inner radius.
  const arcBody = [
    `M ${o0.x} ${o0.y}`,
    `A ${outerR} ${outerR} 0 0 1 ${o1.x} ${o1.y}`,
    `L ${i1.x} ${i1.y}`,
    `A ${innerR} ${innerR} 0 0 0 ${i0.x} ${i0.y}`,
    "Z",
  ].join(" ");

  // Triangle protrudes from the centre of the arc (angle 0) outward.
  // Base sits on the outer rim; tip extends radially past it.
  const tip      = { x: R + TIP_OFF, y: 0 };
  const baseTop  = { x: outerR, y: -TIP_W * 0.55 };
  const baseBot  = { x: outerR, y:  TIP_W * 0.55 };
  const tri      = `M ${tip.x} ${tip.y} L ${baseTop.x} ${baseTop.y} L ${baseBot.x} ${baseBot.y} Z`;

  const accent = "#f59e0b";
  return (
    <div style={{
      position: "absolute", top: "28%", left: "50%",
      transform: "translate(-50%, -50%)",
      width: 0, height: 0, zIndex: 5, pointerEvents: "none",
    }}>
      <svg
        width="240" height="240" viewBox="-120 -120 240 240"
        style={{
          position: "absolute", top: -120, left: -120,
          transform: `rotate(${ang}deg)`,
          transition: "transform 240ms ease, opacity 200ms ease",
          opacity: 0.85 + intensity * 0.15,
          // Layered halo — soft amber glow + drop shadow for depth.
          filter:
            "drop-shadow(0 0 14px rgba(245,158,11,0.55))" +
            " drop-shadow(0 0 4px rgba(245,158,11,0.85))" +
            " drop-shadow(0 4px 8px rgba(0,0,0,0.55))",
        }}>
        {/* Half-ring arc body — symmetric around the direction line */}
        <path
          d={arcBody}
          fill={accent}
          stroke="#ffffff"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        {/* Triangle at the centre of the arc, pointing outward */}
        <path
          d={tri}
          fill={accent}
          stroke="#ffffff"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {/* Bright highlight along the outer edge of the arc — gives
            the half-ring a subtle "lit from above" feel. */}
        <path
          d={`M ${o0.x} ${o0.y}
              A ${outerR} ${outerR} 0 0 1 ${o1.x} ${o1.y}`}
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Thin dotted line connecting the bore reticle to the target's screen
 *  position. Only renders when the operator is far off-target so it
 *  leads the eye toward the correction — drops out as they close in. */
function BoreToTargetLine({ det, panDelta, tiltDelta }: {
  det: { visible: boolean; cx: number; cy: number };
  panDelta: number; tiltDelta: number;
}) {
  if (!det.visible) return null;
  if (Math.abs(panDelta) < 6 && Math.abs(tiltDelta) < 6) return null;
  const startX = 50, startY = 38;
  const endX = det.cx * 100;
  const endY = det.cy * 100;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none"
      style={{
        position: "absolute", inset: 0, zIndex: 4,
        width: "100%", height: "100%", pointerEvents: "none",
      }}>
      <line x1={startX} y1={startY} x2={endX} y2={endY}
        stroke="rgba(255,255,255,0.65)" strokeWidth="0.6"
        strokeDasharray="1.4 1.4" strokeLinecap="round" />
    </svg>
  );
}

/** LeaveFrameNudge — glassy directional arrow at the appropriate edge. */

function LeaveFrameNudge({ edge, onTap }: {
  edge: "N" | "S" | "E" | "W";
  onTap: () => void;
}) {
  const pos: React.CSSProperties =
    edge === "N" ? { top: 96, left: "50%", transform: "translateX(-50%)" }
    : edge === "S" ? { bottom: 220, left: "50%", transform: "translateX(-50%)" }
    : edge === "E" ? { right: 64, top: "42%" }
    : { left: 24, top: "42%" };
  const Icon = edge === "N" ? ArrowUp : edge === "S" ? ArrowDown : edge === "E" ? ArrowRight : ArrowLeft;
  return (
    <div onClick={(e) => { e.stopPropagation(); onTap(); }}
      style={{
        position: "absolute", zIndex: 6, ...pos,
        display: "inline-flex", alignItems: "center", gap: 8,
        cursor: "pointer", pointerEvents: "auto",
      }}>
      <div style={{
        width: 36, height: 36, borderRadius: 999,
        backgroundColor: "rgba(15,23,42,0.7)",
        border: "1px solid rgba(255,255,255,0.25)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        color: "#fff",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        animation: "eye-blink 1.2s infinite",
      }}>
        <Icon size={18} />
      </div>
      <span style={{
        fontFamily: FG, fontSize: 12, fontWeight: 800, letterSpacing: 0.5,
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.92)",
        textShadow: "0 1px 2px rgba(0,0,0,0.7)",
      }}>Tap to follow</span>
    </div>
  );
}

/** Legacy alias kept for callers that still reference DetectionOverlay. */
function DetectionOverlay({ det }: {
  det: {
    visible: boolean; cx: number; cy: number; w: number; h: number;
    conf: number; cls: string; count: number;
    speedKmh: number; altM: number; locked: boolean;
  };
}) {
  // Convert 0..1 viewfinder coords to % offsets on the parent.
  const left   = `${(det.cx - det.w / 2) * 100}%`;
  const top    = `${(det.cy - det.h / 2) * 100}%`;
  const width  = `${det.w * 100}%`;
  const height = `${det.h * 100}%`;
  const color  = det.locked ? "#10b981" : "#fbbf24";
  const bracketLen = det.locked ? 10 : 18;
  return (
    <>
      {/* Bounding box */}
      <div style={{
        position: "absolute", left, top, width, height, zIndex: 5,
        border: `1px ${det.locked ? "solid" : "dashed"} ${color}99`,
        borderRadius: 2,
        boxShadow: det.locked ? `0 0 12px ${color}55, inset 0 0 0 1px ${color}33` : "none",
        pointerEvents: "none",
        transition: "left 320ms linear, top 320ms linear",
      }}>
        {/* 4 corner brackets */}
        {(["tl","tr","bl","br"] as const).map((c) => (
          <span key={c} style={{
            position: "absolute",
            ...(c.includes("t") ? { top: -1 } : { bottom: -1 }),
            ...(c.includes("l") ? { left: -1 } : { right: -1 }),
            width: bracketLen, height: bracketLen,
            borderTop:    c.includes("t") ? `2px solid ${color}` : "none",
            borderBottom: c.includes("b") ? `2px solid ${color}` : "none",
            borderLeft:   c.includes("l") ? `2px solid ${color}` : "none",
            borderRight:  c.includes("r") ? `2px solid ${color}` : "none",
          }} />
        ))}
        {/* Floating label */}
        <div style={{
          position: "absolute", top: -22, left: 0,
          padding: "4px 8px", borderRadius: 3,
          backgroundColor: det.locked ? color : "rgba(0,0,0,0.65)",
          color: det.locked ? "#0f172a" : "#fff",
          border: `1px solid ${color}`,
          fontSize: 12, fontWeight: 800, letterSpacing: 0.4,
          fontFamily: FG, whiteSpace: "nowrap",
          textTransform: "uppercase",
        }}>
          {det.cls} · {Math.round(det.conf)}%
        </div>
        {/* Telemetry pinned to bottom-right of box */}
        <div style={{
          position: "absolute", bottom: -16, right: 0,
          padding: "4px 8px", borderRadius: 2,
          backgroundColor: "rgba(0,0,0,0.7)",
          border: `1px solid ${color}55`,
          fontSize: 8, fontWeight: 700, color: "#fff",
          fontFamily: FG, letterSpacing: 0.3,
          fontVariantNumeric: "tabular-nums",
        }}>
          {det.altM}m · {det.speedKmh}km/h
        </div>
        {/* Centre cross */}
        <span style={{
          position: "absolute", top: "50%", left: "50%",
          width: 10, height: 1.5, backgroundColor: color,
          transform: "translate(-50%, -50%)",
        }} />
        <span style={{
          position: "absolute", top: "50%", left: "50%",
          width: 1.5, height: 10, backgroundColor: color,
          transform: "translate(-50%, -50%)",
        }} />
      </div>

      {/* Scanning sweep line while acquiring */}
      {!det.locked && (
        <div style={{
          position: "absolute", left, top, width, height, zIndex: 5,
          overflow: "hidden", pointerEvents: "none",
        }}>
          <span style={{
            position: "absolute", left: 0, right: 0, height: 1,
            backgroundColor: `${color}cc`,
            boxShadow: `0 0 8px ${color}`,
            animation: "eye-scan 1.2s linear infinite",
          }} />
        </div>
      )}
      <style>{`
        @keyframes eye-scan {
          0%   { top: 0%; }
          100% { top: 100%; }
        }
      `}</style>
    </>
  );
}

/** Horizontal compass strip — N, NE, E… ticks scroll under a centred caret.
 *  Span is fixed (±90°) so the user sees ~5 cardinal labels at once.
 *  When a pan target is provided, an accent caret rides on the tape at
 *  the heading the camera needs to reach. */
function CompassStrip({ heading, panDelta = 0, onTarget = false }: {
  heading: number; panDelta?: number; onTarget?: boolean;
}) {
  const span = 180;            // total degrees visible across the strip
  const labels: Array<{ deg: number; label: string; major: boolean }> = [];
  for (let d = -360; d <= 720; d += 15) {
    const norm = ((d % 360) + 360) % 360;
    const cardinal = norm === 0 ? "N" : norm === 45 ? "NE" : norm === 90 ? "E"
                   : norm === 135 ? "SE" : norm === 180 ? "S" : norm === 225 ? "SW"
                   : norm === 270 ? "W" : norm === 315 ? "NW" : "";
    labels.push({ deg: d, label: cardinal, major: !!cardinal });
  }
  // Translate so the current heading sits at center.
  // px-per-degree = stripWidth / span; strip is full width of 360 phone.
  const stripWidthPx = 360;
  const pxPerDeg = stripWidthPx / span;
  return (
    <div style={{
      position: "relative", width: "100%", height: 30,
      overflow: "hidden",
    }}>
      {/* Transparent — sits directly on the camera. Ticks + labels carry
       *  their own halo so they read in sun glare without a track behind. */}
      {labels.map(({ deg, label, major }, i) => {
        const x = stripWidthPx / 2 + (deg - heading) * pxPerDeg;
        if (x < -20 || x > stripWidthPx + 20) return null;
        return (
          <React.Fragment key={i}>
            <span style={{
              position: "absolute", top: major ? 4 : 9,
              left: x, width: major ? 2 : 1,
              height: major ? 10 : 5,
              backgroundColor: major ? "#FFFFFF" : "rgba(255,255,255,0.65)",
              boxShadow: major ? "0 0 4px rgba(0,0,0,0.55)" : "none",
            }} />
            {major && (
              <span style={{
                position: "absolute", top: 14, left: x,
                transform: "translateX(-50%)",
                fontSize: 12, fontWeight: 800, color: "#FFFFFF",
                fontFamily: FG, letterSpacing: 0.4,
                textShadow: "0 1px 2px rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.55)",
              }}>{label}</span>
            )}
          </React.Fragment>
        );
      })}
      {/* Pan-target caret — rides on the tape at heading + panDelta */}
      {!onTarget && Math.abs(panDelta) > 1 && (() => {
        // Clamp the caret to inside the visible strip so it doesn't drift off.
        const targetX = stripWidthPx / 2 + panDelta * pxPerDeg;
        const clampedX = Math.max(8, Math.min(stripWidthPx - 8, targetX));
        const accent = "#f59e0b";
        return (
          <>
            <span style={{
              position: "absolute", top: 1, left: clampedX,
              transform: "translateX(-50%)",
              width: 0, height: 0,
              borderLeft: "4px solid transparent",
              borderRight: "4px solid transparent",
              borderTop: `5px solid ${accent}`,
            }} />
            <span style={{
              position: "absolute", top: 6, left: clampedX,
              transform: "translateX(-50%)",
              width: 1, height: 18,
              backgroundColor: accent,
            }} />
          </>
        );
      })()}
      {/* Centre caret (bore) — white, with soft black halo for sun glare */}
      <span style={{
        position: "absolute", top: 0, left: "50%",
        transform: "translateX(-50%)",
        width: 0, height: 0,
        borderLeft: "5px solid transparent",
        borderRight: "5px solid transparent",
        borderTop: "6px solid #FFFFFF",
        filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.85))",
      }} />
      <span style={{
        position: "absolute", top: 6, left: "50%",
        transform: "translateX(-50%)",
        width: 2, height: 20,
        backgroundColor: "#FFFFFF",
        boxShadow: "0 0 4px rgba(0,0,0,0.85)",
      }} />
    </div>
  );
}

/** Submitted overlay — the natural end of the live SITREP. Says what's
 *  already been sent (everything streamed during the session). */
function SubmittedOverlay({ reportId, onDone }: {
  reportId: string; onDone: () => void;
}) {
  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 20,
      display: "flex", flexDirection: "column",
      backgroundColor: "rgba(11,13,16,0.96)",
      color: "#fff", fontFamily: FG,
      padding: "32px 20px 24px",
      backdropFilter: "blur(8px)",
    }}>
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        textAlign: "center", gap: 16,
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: 999,
          backgroundColor: "rgba(16,185,129,0.18)",
          border: "1px solid rgba(16,185,129,0.55)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <CheckCircle2 size={32} color="#10b981" />
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.2 }}>
          SITREP submitted
        </div>
        <div style={{
          fontSize: 12, color: "rgba(255,255,255,0.70)", lineHeight: 1.5,
          maxWidth: 280,
        }}>
          Everything you answered was sent live to command. Reference below.
        </div>
        <div style={{
          marginTop: 4, padding: "4px 12px", borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.16)",
          fontFamily: FG,
          fontSize: 14, fontWeight: 700,
        }}>{reportId}</div>
      </div>
      <button onClick={onDone} style={{
        width: "100%", height: 44, borderRadius: 8,
        border: "none", cursor: "pointer",
        backgroundColor: "#fff", color: "#0f172a",
        fontFamily: FG, fontSize: 14, fontWeight: 700,
      }}>Done</button>
    </div>
  );
}

/** Audio cue overlay — replaces the visual detection box at night. Three
 *  concentric pinging rings centred where the camera is pointed, hinting
 *  the operator to centre on the sound and use the compass + sound mic. */
function AudioCueOverlay({ heading: _heading }: { heading: number }) {
  return (
    <div style={{
      position: "absolute", top: "28%", left: "50%",
      transform: "translate(-50%, -50%)",
      width: 180, height: 180, zIndex: 5,
      pointerEvents: "none",
    }}>
      {[0, 0.6, 1.2].map((delay, i) => (
        <span key={i} style={{
          position: "absolute", inset: 0, borderRadius: "50%",
          border: "2px solid rgba(96,165,250,0.7)",
          animation: `audio-pulse 2.2s ${delay}s infinite ease-out`,
        }} />
      ))}
      <span style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: "#60a5fa",
        boxShadow: "0 0 12px #60a5fa",
      }} />
      <div style={{
        position: "absolute", top: "calc(100% + 10px)", left: "50%",
        transform: "translateX(-50%)",
        fontSize: 12, fontWeight: 800, letterSpacing: 0.6,
        color: "rgba(96,165,250,0.95)",
        textShadow: "0 1px 2px rgba(0,0,0,0.6)",
        whiteSpace: "nowrap",
      }}>SCANNING</div>
    </div>
  );
}
