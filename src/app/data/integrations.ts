/**
 * Atmos Web · Integrations data store (PRD §10.6 / §14.13)
 *
 * Receiver-side `Atmos Bridge` instances + Phase 1 placeholder for future
 * integration types. Single in-memory store with pub/sub so the
 * Integrations module + Map / Reports / audit log all stay in sync.
 */

export type BridgeStatus = "Healthy" | "Degraded" | "Attention" | "Offline";
export type BridgeControlState = "Running" | "Paused";
export type BridgeReceiveState = "Receiving" | "Idle" | "Reassembling" | "Error";

export interface BridgeInstance {
  id: string;
  name: string;
  integrationType: "Atmos Bridge";

  // Identity & profile
  referenceCode?: string;       // human-friendly short code
  profileVersion?: string;      // QR / payload schema profile e.g. "v1.4"

  // Receiver hardware
  receiverDeviceId: string;
  hardwareModel?: string;
  firmwareVersion?: string;

  // Camera / input
  linkedCamera: string;
  cameraModel?: string;
  cameraResolution?: string;    // e.g. "1920x1080"
  cameraFps?: number;

  // Site / deployment
  siteLabel?: string;
  lat?: number;
  lng?: number;
  owningUnit?: string;
  custodianOperator?: string;

  // Network & auth
  networkSegment?: string;
  endpointRef?: string;
  authRef?: string;

  // Policy
  retentionDays?: number;
  autoResumeOnHeartbeat?: boolean;
  notes?: string;

  // Live operational state
  status: BridgeStatus;
  controlState: BridgeControlState;
  receiveState: BridgeReceiveState;
  lastReceivedAtMs?: number;
  lastDeliveredAtMs?: number;
  totals: { received: number; verified: number; delivered: number; rejected: number; duplicate: number };
  // Last 14d daily SITREP intake (newest last)
  history14d: number[];
  // Recent transfer / event timeline (most recent first)
  recentEvents: Array<{ ts: number; kind: "received" | "verified" | "delivered" | "rejected" | "duplicate" | "paused" | "resumed"; ref?: string }>;
}

const HOUR = 3600_000;
const DAY = 24 * HOUR;

function makeHistory(seed: number): number[] {
  // pseudo-random but deterministic so reloads don't shift the chart
  const out: number[] = [];
  let s = seed;
  for (let i = 0; i < 14; i++) {
    s = (s * 9301 + 49297) % 233280;
    out.push(Math.round((s / 233280) * 18) + 2);
  }
  return out;
}

let _bridges: BridgeInstance[] = [
  {
    id: "BR-INST-01", name: "Bridge · Pathankot Receive",
    integrationType: "Atmos Bridge",
    receiverDeviceId: "RX-A1-PTKT", linkedCamera: "CAM-A1 · Receiver bay North",
    status: "Healthy", controlState: "Running", receiveState: "Receiving",
    lastReceivedAtMs: Date.now() -  9 * 60_000, lastDeliveredAtMs: Date.now() -  9 * 60_000 + 8_000,
    totals: { received: 187, verified: 184, delivered: 184, rejected: 1, duplicate: 2 },
    history14d: makeHistory(11),
    recentEvents: [
      { ts: Date.now() -  9 * 60_000, kind: "delivered", ref: "VSITREP-SR-2402-A" },
      { ts: Date.now() - 24 * 60_000, kind: "verified",  ref: "BR-K1A" },
      { ts: Date.now() - 41 * 60_000, kind: "received",  ref: "BR-K1A" },
      { ts: Date.now() -  3 * HOUR,   kind: "delivered", ref: "VSITREP-SR-2402-B" },
      { ts: Date.now() -  7 * HOUR,   kind: "duplicate", ref: "BR-K1B-dup" },
    ],
  },
  {
    id: "BR-INST-02", name: "Bridge · Jalandhar Receive",
    integrationType: "Atmos Bridge",
    receiverDeviceId: "RX-A2-JLND", linkedCamera: "CAM-A2 · Receiver bay East",
    status: "Degraded", controlState: "Running", receiveState: "Reassembling",
    lastReceivedAtMs: Date.now() - 47 * 60_000, lastDeliveredAtMs: Date.now() - 50 * 60_000,
    totals: { received: 102, verified: 95, delivered: 94, rejected: 4, duplicate: 3 },
    history14d: makeHistory(23),
    recentEvents: [
      { ts: Date.now() - 47 * 60_000, kind: "received",  ref: "BR-J9X" },
      { ts: Date.now() -  2 * HOUR,   kind: "rejected",  ref: "BR-J9R" },
      { ts: Date.now() -  5 * HOUR,   kind: "delivered", ref: "VSITREP-SR-2401-C" },
    ],
  },
  {
    id: "BR-INST-03", name: "Bridge · Adampur Receive",
    integrationType: "Atmos Bridge",
    receiverDeviceId: "RX-A3-ADMP", linkedCamera: "CAM-A3 · Receiver bay West",
    status: "Healthy", controlState: "Paused", receiveState: "Idle",
    lastReceivedAtMs: Date.now() - 6 * HOUR, lastDeliveredAtMs: Date.now() - 6 * HOUR + 12_000,
    totals: { received: 64, verified: 64, delivered: 64, rejected: 0, duplicate: 0 },
    history14d: makeHistory(41),
    recentEvents: [
      { ts: Date.now() - 6 * HOUR,  kind: "paused" },
      { ts: Date.now() - 6.1 * HOUR, kind: "delivered", ref: "VSITREP-SR-2401-D" },
    ],
  },
  {
    id: "BR-INST-04", name: "Bridge · Mukerian Receive",
    integrationType: "Atmos Bridge",
    receiverDeviceId: "RX-A4-MKRN", linkedCamera: "CAM-A4 · Mobile cell",
    status: "Attention", controlState: "Running", receiveState: "Error",
    lastReceivedAtMs: Date.now() - 11 * HOUR, lastDeliveredAtMs: Date.now() - 12 * HOUR,
    totals: { received: 41, verified: 36, delivered: 33, rejected: 3, duplicate: 2 },
    history14d: makeHistory(67),
    recentEvents: [
      { ts: Date.now() - 11 * HOUR, kind: "rejected", ref: "BR-MK4-bad-hash" },
      { ts: Date.now() - 12 * HOUR, kind: "delivered", ref: "VSITREP-SR-2401-E" },
    ],
  },
  {
    id: "BR-INST-05", name: "Bridge · Field Receive (mobile)",
    integrationType: "Atmos Bridge",
    receiverDeviceId: "RX-FIELD-1", linkedCamera: "CAM-F1 · Field handheld",
    status: "Offline", controlState: "Paused", receiveState: "Idle",
    totals: { received: 8, verified: 7, delivered: 7, rejected: 0, duplicate: 1 },
    history14d: makeHistory(89),
    recentEvents: [
      { ts: Date.now() - 2 * DAY, kind: "paused" },
    ],
  },
];

const _subs = new Set<() => void>();
function notify() { _subs.forEach((f) => f()); }

export function getBridgeInstances(): BridgeInstance[] { return _bridges; }

export function subscribeBridgeInstances(fn: () => void): () => void {
  _subs.add(fn);
  return () => { _subs.delete(fn); };
}

export function setBridgeControlState(id: string, state: BridgeControlState): void {
  _bridges = _bridges.map((b) => {
    if (b.id !== id) return b;
    return {
      ...b,
      controlState: state,
      receiveState: state === "Paused" ? "Idle" : "Receiving",
      recentEvents: [{ ts: Date.now(), kind: state === "Paused" ? "paused" : "resumed" }, ...b.recentEvents],
    };
  });
  notify();
}

/** Register a new Atmos Bridge receiver-side instance. Defaults to a
 *  paused + idle state unless the operator chose `Running` at registration. */
export interface NewBridgeInstanceInput {
  // Identity
  name: string;
  referenceCode?: string;
  profileVersion?: string;
  // Receiver hardware
  receiverDeviceId: string;
  hardwareModel?: string;
  firmwareVersion?: string;
  // Camera
  linkedCamera: string;
  cameraModel?: string;
  cameraResolution?: string;
  cameraFps?: number;
  // Site
  siteLabel?: string;
  lat?: number;
  lng?: number;
  owningUnit?: string;
  custodianOperator?: string;
  // Network & auth
  networkSegment?: string;
  endpointRef?: string;
  authRef?: string;
  // Policy
  retentionDays?: number;
  autoResumeOnHeartbeat?: boolean;
  notes?: string;
  // Initial state
  initialControlState?: BridgeControlState;
}

export function addBridgeInstance(input: NewBridgeInstanceInput): BridgeInstance {
  const id = `BR-INST-${(_bridges.length + 1).toString().padStart(2, "0")}`;
  const initial = input.initialControlState ?? "Paused";
  const fresh: BridgeInstance = {
    id, name: input.name, integrationType: "Atmos Bridge",
    referenceCode: input.referenceCode,
    profileVersion: input.profileVersion,
    receiverDeviceId: input.receiverDeviceId,
    hardwareModel: input.hardwareModel,
    firmwareVersion: input.firmwareVersion,
    linkedCamera: input.linkedCamera,
    cameraModel: input.cameraModel,
    cameraResolution: input.cameraResolution,
    cameraFps: input.cameraFps,
    siteLabel: input.siteLabel,
    lat: input.lat, lng: input.lng,
    owningUnit: input.owningUnit,
    custodianOperator: input.custodianOperator,
    networkSegment: input.networkSegment,
    endpointRef: input.endpointRef,
    authRef: input.authRef,
    retentionDays: input.retentionDays,
    autoResumeOnHeartbeat: input.autoResumeOnHeartbeat,
    notes: input.notes,
    status: "Healthy",
    controlState: initial,
    receiveState: initial === "Running" ? "Receiving" : "Idle",
    totals: { received: 0, verified: 0, delivered: 0, rejected: 0, duplicate: 0 },
    history14d: new Array(14).fill(0),
    recentEvents: [{ ts: Date.now(), kind: initial === "Running" ? "resumed" : "paused" }],
  };
  _bridges = [fresh, ..._bridges];
  notify();
  return fresh;
}
