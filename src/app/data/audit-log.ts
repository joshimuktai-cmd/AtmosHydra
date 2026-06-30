/**
 * Audit log — single source of truth across the three Atmos products.
 *
 * Captures every action surface listed in:
 *   • Atmos Web §15.1          (catalogue / inventory / sensor / VP-VA / task / AAR / alert)
 *   • Atmos Bridge §9.8        (transfer pkg / display / replay / verify / deliver / reject / dup)
 *   • Atmos Eye §15.1          (report create / edit / submit / sync retry / enrich)
 *
 * In-memory pub/sub store; swap with backend later by replacing this file.
 * Read-only viewer rendered at /settings/audit (Settings → Audit log).
 */

export type AuditProduct = "Atmos Web" | "Atmos Bridge" | "Atmos Eye";

export type AuditCategory =
  | "classification"
  | "recommendation"
  | "alert"
  | "task"
  | "aar"
  | "catalogue"
  | "inventory"
  | "sensor"
  | "vp-va"
  | "transfer"
  | "scan"
  | "verification"
  | "duplicate"
  | "delivery"
  | "key-rotation"
  | "report"
  | "sync"
  | "enrichment"
  | "system";

export interface AuditEntry {
  id: string;
  timestampMs: number;
  product: AuditProduct;
  category: AuditCategory;
  action: string;                                 // human-readable verb phrase
  actorId: string;
  actorName: string;
  actorRole: string;
  subjectId?: string;                             // id of the thing acted on
  subjectLabel?: string;                          // short label for display
  before?: Record<string, unknown>;               // before-snapshot when applicable
  after?: Record<string, unknown>;                // after-snapshot when applicable
  details?: string;                               // free text
}

const _entries: AuditEntry[] = [];
const _subs = new Set<() => void>();

function notify() { _subs.forEach((fn) => fn()); }

export function getAuditEntries(): readonly AuditEntry[] { return _entries; }

export function subscribeAudit(fn: () => void): () => void {
  _subs.add(fn);
  return () => { _subs.delete(fn); };
}

/** Append an audit entry. */
export function logAudit(entry: Omit<AuditEntry, "id" | "timestampMs"> & Partial<Pick<AuditEntry, "timestampMs">>): AuditEntry {
  const e: AuditEntry = {
    id: `AUD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    timestampMs: entry.timestampMs ?? Date.now(),
    ...entry,
  };
  _entries.unshift(e);
  notify();
  return e;
}

/* =====================================================================
   SEED — a baseline so the Audit page has content from first paint
   ===================================================================== */
(function seed() {
  if (_entries.length > 0) return;
  const t = Date.now();
  const seeds: Omit<AuditEntry, "id" | "timestampMs">[] = [
    {
      product: "Atmos Web", category: "alert", action: "Early Warning generated",
      actorId: "system", actorName: "System", actorRole: "System",
      subjectId: "EW-2402-A", subjectLabel: "Threat closing on VP-Jal-1",
      details: "Confidence 0.82 · TOT 47s",
    },
    {
      product: "Atmos Web", category: "task", action: "C-UAS Task accepted",
      actorId: "duty-01", actorName: "Sgt. P. Kaur", actorRole: "Duty Operator",
      subjectId: "TASK-2402-A", subjectLabel: "TASK-2402-A",
      before: { state: "Pending" }, after: { state: "Acknowledged" },
    },
    {
      product: "Atmos Web", category: "catalogue", action: "UAS type edited",
      actorId: "padmin-1", actorName: "Lt. R. Singh", actorRole: "Pilot Admin",
      subjectId: "UAS-DJI-MAV3", subjectLabel: "DJI Mavic 3 Enterprise",
      before: { mtomKg: 0.92 }, after: { mtomKg: 0.95 }, details: "Calibration update",
    },
    {
      product: "Atmos Web", category: "vp-va", action: "VP created",
      actorId: "padmin-1", actorName: "Lt. R. Singh", actorRole: "Pilot Admin",
      subjectId: "VP-JAL-3", subjectLabel: "Jalandhar Substation 3",
    },
    {
      product: "Atmos Eye", category: "report", action: "Sighting report submitted",
      actorId: "rep-12", actorName: "L/Nk H. Yadav", actorRole: "Reporter",
      subjectId: "SR-2402-A", subjectLabel: "SR-2402-A",
      after: { type: "Single UAS", confidence: "High" },
    },
    {
      product: "Atmos Bridge", category: "transfer", action: "Transfer packaged",
      actorId: "sender-cell", actorName: "Bridge Sender Cell", actorRole: "System",
      subjectId: "T-A1B2C-2402A", subjectLabel: "VS-SR-2402-A",
      details: "frames=8 · hash=cf12ae39 · profile=phase1-default",
    },
    {
      product: "Atmos Bridge", category: "delivery", action: "Visual SITREP delivered",
      actorId: "receiver-cell", actorName: "Bridge Receiver Cell", actorRole: "System",
      subjectId: "VSITREP-SR-2402-A", subjectLabel: "VSITREP-SR-2402-A",
      details: "Landed in Atmos Web Reports",
    },
  ];
  seeds.forEach((s, i) => {
    _entries.push({
      ...s,
      id: `AUD-SEED-${i}`,
      timestampMs: t - (seeds.length - i) * 7 * 60 * 1000,
    });
  });
})();

/* =====================================================================
   CONVENIENCE HELPERS — one function per spec'd action surface
   These are used by the rest of the codebase to keep call-sites concise.
   ===================================================================== */

// Tasks
export function auditTaskTransition(actor: AuditActor, taskId: string, from: string, to: string, details?: string) {
  return logAudit({
    product: "Atmos Web", category: "task",
    action: `Task ${from} → ${to}`,
    ...actor,
    subjectId: taskId, subjectLabel: taskId,
    before: { state: from }, after: { state: to },
    details,
  });
}
export function auditAarSubmit(actor: AuditActor, taskId: string, outcome: string) {
  return logAudit({
    product: "Atmos Web", category: "aar",
    action: "AAR submitted",
    ...actor,
    subjectId: taskId, subjectLabel: taskId,
    after: { outcome },
  });
}

// Catalogue
export function auditCatalogueEdit(actor: AuditActor, recordId: string, label: string,
  before: Record<string, unknown>, after: Record<string, unknown>, note?: string) {
  return logAudit({
    product: "Atmos Web", category: "catalogue",
    action: "Catalogue record edited",
    ...actor, subjectId: recordId, subjectLabel: label,
    before, after, details: note,
  });
}

// Inventory
export function auditInventoryOverride(actor: AuditActor, instanceId: string, label: string,
  before: Record<string, unknown>, after: Record<string, unknown>, reason: string) {
  return logAudit({
    product: "Atmos Web", category: "inventory",
    action: "Inventory override applied",
    ...actor, subjectId: instanceId, subjectLabel: label,
    before, after, details: reason,
  });
}

// VP / VA
export function auditVpVa(actor: AuditActor, recordId: string, label: string, op: "created" | "edited" | "removed", reason?: string) {
  return logAudit({
    product: "Atmos Web", category: "vp-va",
    action: `VP/VA ${op}`,
    ...actor, subjectId: recordId, subjectLabel: label,
    details: reason,
  });
}

// Sensors
export function auditSensor(actor: AuditActor, sensorId: string, label: string, op: "created" | "edited" | "removed",
  before?: Record<string, unknown>, after?: Record<string, unknown>, reason?: string) {
  return logAudit({
    product: "Atmos Web", category: "sensor",
    action: `Sensor ${op}`,
    ...actor, subjectId: sensorId, subjectLabel: label,
    before, after, details: reason,
  });
}

// Bridge
export function auditTransferPackaged(transferId: string, hash: string, frames: number) {
  return logAudit({
    product: "Atmos Bridge", category: "transfer",
    action: "Transfer packaged",
    actorId: "sender-cell", actorName: "Bridge Sender Cell", actorRole: "System",
    subjectId: transferId, subjectLabel: transferId,
    details: `frames=${frames} · hash=${hash}`,
  });
}
export function auditTransferDisplay(transferId: string, what: "started" | "paused" | "resumed" | "replayed" | "completed" | "expired") {
  return logAudit({
    product: "Atmos Bridge", category: "transfer",
    action: `Transfer display ${what}`,
    actorId: "sender-cell", actorName: "Bridge Sender Cell", actorRole: "System",
    subjectId: transferId, subjectLabel: transferId,
  });
}
export function auditReceiverEvent(transferId: string,
  kind: "scan-started" | "reassembled" | "verified" | "rejected" | "duplicate" | "delivered" | "delivery-failed",
  details?: string) {
  return logAudit({
    product: "Atmos Bridge",
    category: kind === "verified" ? "verification" : kind === "duplicate" ? "duplicate" : kind === "rejected" ? "verification" : kind === "delivered" ? "delivery" : "scan",
    action: `Receiver ${kind.replace("-", " ")}`,
    actorId: "receiver-cell", actorName: "Bridge Receiver Cell", actorRole: "System",
    subjectId: transferId, subjectLabel: transferId,
    details,
  });
}

// Eye
export function auditReport(actor: AuditActor, reportId: string, op: "created" | "edited" | "submitted" | "enriched") {
  return logAudit({
    product: "Atmos Eye",
    category: op === "enriched" ? "enrichment" : "report",
    action: `Sighting report ${op}`,
    ...actor, subjectId: reportId, subjectLabel: reportId,
  });
}
export function auditSyncRetry(actor: AuditActor, reportId: string) {
  return logAudit({
    product: "Atmos Eye", category: "sync",
    action: "Sync retry attempted",
    ...actor, subjectId: reportId, subjectLabel: reportId,
  });
}

interface AuditActor {
  actorId: string;
  actorName: string;
  actorRole: string;
}
