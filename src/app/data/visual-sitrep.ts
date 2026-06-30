/**
 * Visual SITREP — the cross-product data spine.
 *
 *   Atmos Eye (Sighting Report) → Atmos Bridge (Visual SITREP wrapped in a
 *   Bridge Transfer) → Atmos Web (Visual SITREP delivered into Reports +
 *   Map historical layer).
 *
 * Provenance carried end-to-end:
 *   source product   = "Atmos Eye"
 *   transfer path    = "Atmos Bridge"
 *   receiving record = Atmos Web Reports
 *
 * All three products subscribe to the same in-memory store so the demo
 * shows the loop close in real time. Replacing the store with a real
 * service later is a one-file swap.
 */

import {
  auditReport, auditSyncRetry,
  auditTransferPackaged, auditTransferDisplay, auditReceiverEvent,
} from "./audit-log";

/* =====================================================================
   SHARED DOMAIN TYPES
   ===================================================================== */
export type SightingType =
  | "Single UAS"
  | "Swarm"
  | "Unknown air activity"
  | "Hostile reconnaissance";

export type Confidence = "Low" | "Medium" | "High";

export interface MediaAttachment {
  id: string;
  kind: "photo" | "video" | "audio";
  /** "transferred" means the binary was approved + crossed the air gap. */
  status: "captured" | "transferred" | "manifest-only";
  capturedAtMs: number;
  thumbnail?: string;
  /** Bytes when known; demo seeds keep this small to stay within QR profile. */
  bytes?: number;
  caption?: string;
}

/* =====================================================================
   ATMOS EYE — Sighting Report (mobile-facing)
   ===================================================================== */
export type SightingReportStatus =
  | "Draft"
  | "Queued"            // safe on device, awaiting sync
  | "Sending"           // uploading to bridge intake
  | "Accepted by Bridge"
  | "Sync failed"
  | "Needs follow-up";

export interface SightingReport {
  id: string;
  createdAtMs: number;
  eventTimestampMs: number;

  // Reporter + auto-captured device context
  reporterId: string;
  reporterName: string;
  reporterRank?: string;
  deviceTimestampSource: string;       // e.g. "GPS-disciplined NTP"
  connectionStateAtSubmit?: "Online" | "Offline" | "Weak";

  // Location auto-captured at draft-open + refresh before submit when possible
  lat: number;
  lng: number;
  locationAccuracyM?: number;

  // Structured payload (operator-useful)
  sightingType: SightingType;
  confidence: Confidence;
  countUas?: number;
  movementDirection?: string;          // free text e.g. "NE"
  movementPattern?: "Linear" | "Loitering" | "Erratic";
  altitudeEstimateM?: number;
  distanceEstimateM?: number;
  speedEstimateKmh?: number;
  soundPresent?: boolean;
  visualLightSignature?: string;
  payloadSuspicion?: string;
  freeTextNote?: string;

  // Evidence
  media: MediaAttachment[];

  // Status surfaced to user (matches Eye spec §5.4)
  status: SightingReportStatus;
  submissionAttempts: number;
  submittedAtMs?: number;
  bridgeIntakeAtMs?: number;
  bridgeQueueRef?: string;

  // Provenance
  source: "Atmos Eye";
  sourceDiscipline: "HUMINT";
  sourceSubtype: "VISUAL_REPORT" | "FIELD_OBSERVER_REPORT";
}

/* =====================================================================
   ATMOS BRIDGE — Visual SITREP, Bridge Transfer, frames, sessions
   ===================================================================== */
export type BridgeSenderState =
  | "Queued"
  | "Packaging"
  | "Ready to display"
  | "Displaying"
  | "Display complete"
  | "Packaging failed"
  | "Expired";

export type BridgeReceiverState =
  | "Idle"
  | "Scanning"
  | "Reassembling"
  | "Verified"
  | "Rejected"
  | "Duplicate"
  | "Delivered"
  | "Delivery failed";

export interface VisualSitrep {
  id: string;                          // distinct from sourceReportId
  sourceReportId: string;              // Sighting Report id
  packagingTimestampMs: number;
  eventTimestampMs: number;
  reporterIdentity: string;
  sightingLocation: { lat: number; lng: number; accuracyM?: number };
  sightingType: SightingType;
  confidence: Confidence;
  structured: {
    countUas?: number;
    movementDirection?: string;
    movementPattern?: string;
    altitudeEstimateM?: number;
    speedEstimateKmh?: number;
    soundPresent?: boolean;
    visualLightSignature?: string;
    payloadSuspicion?: string;
    freeTextNote?: string;
  };
  mediaManifest: MediaAttachment[];     // metadata only across bridge by default
  schemaVersion: string;
  profileVersion: string;
  payloadHash: string;                  // integrity
  signature: string;                    // authenticity placeholder
  // Provenance
  source: "Atmos Eye";
  transferPath: "Atmos Bridge";
  sourceDiscipline: "HUMINT";
  sourceSubtype: "VISUAL_REPORT" | "FIELD_OBSERVER_REPORT";
}

export interface QRFrame {
  transferId: string;
  index: number;
  total: number;
  payload: string;                      // base64-ish encoded chunk
  schemaVersion: string;
  payloadHashRef: string;
}

export interface BridgeTransfer {
  id: string;                           // Transfer ID
  visualSitrep: VisualSitrep;
  frames: QRFrame[];
  senderState: BridgeSenderState;
  receiverState?: BridgeReceiverState;  // independent — sender never reads this
  // Local timestamps
  packagedAtMs: number;
  displayStartedAtMs?: number;
  displayCompleteAtMs?: number;
  receivedFirstFrameAtMs?: number;
  receivedLastFrameAtMs?: number;
  verifiedAtMs?: number;
  deliveredAtMs?: number;               // local-only, never returned to sender
  // If receiver-side delivery fails, surface the reason to the receiver
  rejectionReason?: string;
  // Bridge → Atmos Web — the receiving record id once delivered
  webRecordId?: string;
}

export interface TransferSession {
  id: string;
  transferId: string;
  side: "Sender" | "Receiver";
  deviceId: string;
  operatorId?: string;
  startedAtMs: number;
  endedAtMs?: number;
  finalLocalState: BridgeSenderState | BridgeReceiverState;
  retryCount: number;
}

/* =====================================================================
   IN-MEMORY STORE (one source of truth for all three products)
   ===================================================================== */

let _reports: SightingReport[] = [];
let _transfers: BridgeTransfer[] = [];
let _sitrepsDelivered: VisualSitrep[] = [];  // landed in Atmos Web Reports

const _subs = new Set<() => void>();
function notify() { _subs.forEach((fn) => fn()); }

export function subscribeVisualSitrep(fn: () => void): () => void {
  _subs.add(fn);
  return () => { _subs.delete(fn); };
}

/* ---- Atmos Eye API ---- */
export function getSightingReports(): SightingReport[] { return _reports; }
export function getReportById(id: string): SightingReport | undefined {
  return _reports.find((r) => r.id === id);
}
export function submitSightingReport(r: SightingReport): void {
  // append + flip to Queued / Sending depending on connection
  const isOnline = r.connectionStateAtSubmit !== "Offline";
  const next: SightingReport = {
    ...r,
    status: isOnline ? "Sending" : "Queued",
    submissionAttempts: r.submissionAttempts + 1,
    submittedAtMs: Date.now(),
  };
  _reports = [next, ..._reports.filter((x) => x.id !== r.id)];
  notify();
  auditReport({ actorId: r.reporterId, actorName: r.reporterName, actorRole: "Reporter" }, r.id, "submitted");

  if (isOnline) {
    // Simulate the brief upload window then mark as Accepted by Bridge
    setTimeout(() => {
      _reports = _reports.map((x) => x.id === r.id ? {
        ...x,
        status: "Accepted by Bridge",
        bridgeIntakeAtMs: Date.now(),
        bridgeQueueRef: `BR-${Date.now().toString(36).toUpperCase()}`,
      } : x);

      // And immediately spawn a Bridge transfer in Queued state.
      const transfer = packageForBridge(next);
      _transfers = [transfer, ..._transfers];
      notify();
      auditTransferPackaged(transfer.id, transfer.visualSitrep.payloadHash, transfer.frames.length);
    }, 1500);
  }
}
export function retrySightingReport(id: string): void {
  const r = _reports.find((x) => x.id === id);
  if (!r) return;
  auditSyncRetry({ actorId: r.reporterId, actorName: r.reporterName, actorRole: "Reporter" }, id);
  submitSightingReport({ ...r, status: "Sending", connectionStateAtSubmit: "Online" });
}
export function enrichSightingReport(id: string, patch: Partial<SightingReport>): void {
  _reports = _reports.map((x) => x.id === id ? { ...x, ...patch } : x);
  notify();
  const r = _reports.find((x) => x.id === id);
  if (r) auditReport({ actorId: r.reporterId, actorName: r.reporterName, actorRole: "Reporter" }, id, "enriched");
}

/* ---- Atmos Bridge API ---- */
export function getBridgeTransfers(): BridgeTransfer[] { return _transfers; }
export function getTransferById(id: string): BridgeTransfer | undefined {
  return _transfers.find((t) => t.id === id);
}
export function setSenderState(transferId: string, state: BridgeSenderState): void {
  _transfers = _transfers.map((t) => t.id === transferId ? {
    ...t,
    senderState: state,
    displayStartedAtMs: state === "Displaying" ? Date.now() : t.displayStartedAtMs,
    displayCompleteAtMs: state === "Display complete" ? Date.now() : t.displayCompleteAtMs,
  } : t);
  notify();
  if (state === "Displaying")        auditTransferDisplay(transferId, "started");
  else if (state === "Display complete") auditTransferDisplay(transferId, "completed");
  else if (state === "Expired")      auditTransferDisplay(transferId, "expired");
}
export function setReceiverState(transferId: string, state: BridgeReceiverState, extras?: Partial<BridgeTransfer>): void {
  _transfers = _transfers.map((t) => t.id === transferId ? {
    ...t,
    receiverState: state,
    ...extras,
    receivedFirstFrameAtMs: state === "Scanning"     ? Date.now() : t.receivedFirstFrameAtMs,
    receivedLastFrameAtMs:  state === "Reassembling" ? Date.now() : t.receivedLastFrameAtMs,
    verifiedAtMs:           state === "Verified"     ? Date.now() : t.verifiedAtMs,
    deliveredAtMs:          state === "Delivered"    ? Date.now() : t.deliveredAtMs,
  } : t);
  notify();
  if (state === "Scanning")      auditReceiverEvent(transferId, "scan-started");
  else if (state === "Reassembling") auditReceiverEvent(transferId, "reassembled");
  else if (state === "Verified") auditReceiverEvent(transferId, "verified");
  else if (state === "Rejected") auditReceiverEvent(transferId, "rejected", extras?.rejectionReason);
  else if (state === "Duplicate") auditReceiverEvent(transferId, "duplicate");
  else if (state === "Delivered") auditReceiverEvent(transferId, "delivered", "Landed in Atmos Web Reports");
  else if (state === "Delivery failed") auditReceiverEvent(transferId, "delivery-failed");
}
/** Simulate end-to-end receiver pickup (used by the Bridge demo button). */
export function simulateOpticalTransfer(transferId: string): void {
  const t = getTransferById(transferId);
  if (!t) return;
  setReceiverState(transferId, "Scanning");
  setTimeout(() => setReceiverState(transferId, "Reassembling"),  600);
  setTimeout(() => {
    // Duplicate detection — if the Visual SITREP already exists in Web, mark dup
    if (_sitrepsDelivered.some((s) => s.id === t.visualSitrep.id)) {
      setReceiverState(transferId, "Duplicate");
      return;
    }
    setReceiverState(transferId, "Verified");
  }, 1300);
  setTimeout(() => {
    if (_sitrepsDelivered.some((s) => s.id === t.visualSitrep.id)) return;
    setReceiverState(transferId, "Delivered", {
      webRecordId: `VSITREP-${t.visualSitrep.id}`,
    });
    _sitrepsDelivered = [t.visualSitrep, ..._sitrepsDelivered];
    notify();
  }, 2200);
}

/* ---- Atmos Web API ---- */
export function getDeliveredSitreps(): VisualSitrep[] { return _sitrepsDelivered; }
export function getDeliveredSitrepById(id: string): VisualSitrep | undefined {
  return _sitrepsDelivered.find((s) => s.id === id);
}

/* =====================================================================
   PACKAGING (Eye Sighting Report → Bridge Visual SITREP)
   ===================================================================== */
function packageForBridge(r: SightingReport): BridgeTransfer {
  const transferId = `T-${Date.now().toString(36).toUpperCase()}-${r.id.slice(-4)}`;
  const sitrepId = `VS-${r.id}`;
  const sitrep: VisualSitrep = {
    id: sitrepId,
    sourceReportId: r.id,
    packagingTimestampMs: Date.now(),
    eventTimestampMs: r.eventTimestampMs,
    reporterIdentity: `${r.reporterRank ?? ""} ${r.reporterName}`.trim(),
    sightingLocation: { lat: r.lat, lng: r.lng, accuracyM: r.locationAccuracyM },
    sightingType: r.sightingType,
    confidence: r.confidence,
    structured: {
      countUas: r.countUas,
      movementDirection: r.movementDirection,
      movementPattern: r.movementPattern,
      altitudeEstimateM: r.altitudeEstimateM,
      speedEstimateKmh: r.speedEstimateKmh,
      soundPresent: r.soundPresent,
      visualLightSignature: r.visualLightSignature,
      payloadSuspicion: r.payloadSuspicion,
      freeTextNote: r.freeTextNote,
    },
    mediaManifest: r.media.map((m) => ({ ...m, status: m.status === "transferred" ? "transferred" : "manifest-only" })),
    schemaVersion: "vsitrep-1.0",
    profileVersion: "phase1-default",
    payloadHash: hashString(`${r.id}|${r.lat}|${r.lng}|${r.eventTimestampMs}`),
    signature: `sig-${r.id}`,
    source: "Atmos Eye",
    transferPath: "Atmos Bridge",
    sourceDiscipline: "HUMINT",
    sourceSubtype: r.sourceSubtype,
  };

  // Frame budget — split the JSON payload into ≤ N chunks
  const json = JSON.stringify(sitrep);
  const FRAME_CAP = 480;            // characters per frame (demo only)
  const frameCount = Math.max(1, Math.ceil(json.length / FRAME_CAP));
  const frames: QRFrame[] = Array.from({ length: frameCount }).map((_, i) => ({
    transferId,
    index: i,
    total: frameCount,
    payload: json.slice(i * FRAME_CAP, (i + 1) * FRAME_CAP),
    schemaVersion: sitrep.schemaVersion,
    payloadHashRef: sitrep.payloadHash,
  }));

  return {
    id: transferId,
    visualSitrep: sitrep,
    frames,
    senderState: "Queued",
    packagedAtMs: Date.now(),
  };
}

function hashString(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(16).padStart(8, "0");
}

/* =====================================================================
   SEED — 3 historical SITREPs already delivered + 1 mid-flight transfer
   ===================================================================== */
(function seed() {
  if (_sitrepsDelivered.length > 0) return;
  const baseTime = Date.now();
  const r1: SightingReport = {
    id: "SR-2402-A",
    createdAtMs: baseTime - 14 * 3600_000,
    eventTimestampMs: baseTime - 14 * 3600_000 + 60_000,
    reporterId: "rep-12",
    reporterName: "L/Nk H. Yadav",
    reporterRank: "L/Nk",
    deviceTimestampSource: "GPS-disciplined NTP",
    connectionStateAtSubmit: "Online",
    lat: 32.241, lng: 75.622, locationAccuracyM: 6,
    sightingType: "Single UAS",
    confidence: "High",
    countUas: 1,
    movementDirection: "NE",
    movementPattern: "Linear",
    altitudeEstimateM: 600,
    speedEstimateKmh: 110,
    soundPresent: false,
    payloadSuspicion: "EO/IR pod suspected",
    media: [
      { id: "m1", kind: "photo", status: "transferred", capturedAtMs: baseTime - 14 * 3600_000 + 30_000, bytes: 87_000 },
    ],
    status: "Accepted by Bridge",
    submissionAttempts: 1,
    submittedAtMs: baseTime - 14 * 3600_000 + 75_000,
    bridgeIntakeAtMs: baseTime - 14 * 3600_000 + 90_000,
    bridgeQueueRef: "BR-K1A",
    source: "Atmos Eye",
    sourceDiscipline: "HUMINT",
    sourceSubtype: "VISUAL_REPORT",
  };
  const r2: SightingReport = {
    ...r1,
    id: "SR-2402-B",
    createdAtMs: baseTime - 6 * 3600_000,
    eventTimestampMs: baseTime - 6 * 3600_000 + 45_000,
    reporterName: "Sep K. Rao",
    reporterRank: "Sep",
    lat: 31.345, lng: 75.572, locationAccuracyM: 11,
    sightingType: "Unknown air activity",
    confidence: "Medium",
    countUas: 2,
    movementDirection: "E",
    movementPattern: "Erratic",
    altitudeEstimateM: 900,
    speedEstimateKmh: 95,
    soundPresent: true,
    media: [{ id: "m2", kind: "audio", status: "manifest-only", capturedAtMs: baseTime - 6 * 3600_000 + 12_000, bytes: 25_000 }],
    bridgeQueueRef: "BR-K1B",
  };
  const r3: SightingReport = {
    ...r1,
    id: "SR-2401-C",
    createdAtMs: baseTime - 26 * 3600_000,
    eventTimestampMs: baseTime - 26 * 3600_000 + 30_000,
    reporterName: "Hav P. Kumar",
    reporterRank: "Hav",
    lat: 31.443, lng: 75.760, locationAccuracyM: 8,
    sightingType: "Hostile reconnaissance",
    confidence: "High",
    countUas: 1,
    movementDirection: "S",
    movementPattern: "Loitering",
    altitudeEstimateM: 1100,
    speedEstimateKmh: 80,
    media: [{ id: "m3", kind: "video", status: "manifest-only", capturedAtMs: baseTime - 26 * 3600_000 + 8_000, bytes: 4_500_000 }],
    bridgeQueueRef: "BR-J9C",
  };
  _reports = [r1, r2, r3];

  // Already delivered into Atmos Web Reports
  const t1 = packageForBridge(r1);
  const t2 = packageForBridge(r2);
  const t3 = packageForBridge(r3);
  t1.senderState   = "Display complete"; t1.receiverState = "Delivered";
  t1.deliveredAtMs = baseTime - 14 * 3600_000 + 200_000;
  t1.webRecordId   = "VSITREP-SR-2402-A";
  t2.senderState   = "Display complete"; t2.receiverState = "Delivered";
  t2.deliveredAtMs = baseTime - 6 * 3600_000 + 180_000;
  t2.webRecordId   = "VSITREP-SR-2402-B";
  t3.senderState   = "Display complete"; t3.receiverState = "Delivered";
  t3.deliveredAtMs = baseTime - 26 * 3600_000 + 220_000;
  t3.webRecordId   = "VSITREP-SR-2401-C";
  _transfers = [t1, t2, t3];
  _sitrepsDelivered = [t1.visualSitrep, t2.visualSitrep, t3.visualSitrep];

  /* Demo padding — clone the 3 templates with shifted timestamps + bumped
   * ids so /reports → Visual SITREPs always has ≥15 entries to triage. */
  const TEMPLATES = [r1, r2, r3];
  const HOUR = 3600_000;
  let i = 1;
  while (_sitrepsDelivered.length < 15) {
    const base = TEMPLATES[i % TEMPLATES.length];
    const shift = (i + 1) * 4 * HOUR;
    const reporters = [
      { name: "Nk D. Pawar",     rank: "Nk" },
      { name: "Sep M. Chauhan",  rank: "Sep" },
      { name: "Hav R. Bisht",    rank: "Hav" },
      { name: "L/Nk S. Verma",   rank: "L/Nk" },
      { name: "Sep A. Khan",     rank: "Sep" },
      { name: "Hav T. Naidu",    rank: "Hav" },
    ];
    const rep = reporters[i % reporters.length];
    const padded: SightingReport = {
      ...base,
      id: `${base.id}-${i.toString().padStart(2, "0")}`,
      createdAtMs:      base.createdAtMs      - shift,
      eventTimestampMs: base.eventTimestampMs - shift,
      submittedAtMs:    base.submittedAtMs    ? base.submittedAtMs    - shift : undefined,
      bridgeIntakeAtMs: base.bridgeIntakeAtMs ? base.bridgeIntakeAtMs - shift : undefined,
      reporterName: rep.name, reporterRank: rep.rank,
      lat: base.lat + (i % 5) * 0.02 - 0.04,
      lng: base.lng + ((i + 2) % 5) * 0.02 - 0.04,
      bridgeQueueRef: `BR-PAD-${i}`,
    };
    _reports.push(padded);
    const tx = packageForBridge(padded);
    tx.senderState   = "Display complete"; tx.receiverState = "Delivered";
    tx.deliveredAtMs = (padded.submittedAtMs ?? padded.createdAtMs) + 180_000;
    tx.webRecordId   = `VSITREP-${padded.id}`;
    _transfers.push(tx);
    _sitrepsDelivered.push(tx.visualSitrep);
    i++;
  }
})();
