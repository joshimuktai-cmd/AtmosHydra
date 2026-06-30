/**
 * CombinedCataloguePage — archive-style landing for UAS + C-UAS TYPES.
 *
 * Per Atmos Web spec §10.3, the Catalogue holds the two TYPE catalogues
 * (UAS Type, C-UAS Type). Sites and deployed instances are now in
 * Inventory (§10.4).
 *
 *  Step 1: pick a category (UAS, C-UAS) from a hero card.
 *  Step 2: browse the entity catalogue — Cards / List with search.
 *  Step 3: Pilot Admin can open the Create / Edit drawer with grouped
 *          fields per §10.3 (UAS: Identification / Physical / Flight Envelope
 *          / Payload / RF & Signature / Notes; C-UAS: Identification /
 *          Engagement / Wave Treatment / Visualization / Notes).
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  PlaneTakeoff, Shield,
  Plus, Check, ChevronDown,
} from "lucide-react";
import {
  uasAssets as seedUas, cuasAssets as seedCuas,
  type UASAsset, type CUASAsset,
} from "../../data/mock-data";
import { useOperator } from "../operator/OperatorContext";
import { auditCatalogueEdit } from "../../data/audit-log";
import { addChange } from "../../data/change-log";
import { UasTypeDetailPanel, CuasTypeDetailPanel, SensorTypeDetailPanel } from "../catalogue/CatalogueDetailPanel";
import { CreatedDialog } from "../shared/CreatedDialog";
import { ConfirmDialog } from "../shared/ConfirmDialog";
import { RemoveDialog } from "../shared/RemoveDialog";
import {
  getSensorTypes, subscribeSensorTypes, upsertSensorType, removeSensorType,
  type SensorType,
} from "../../data/sensor-types";
import { Radio, Search } from "lucide-react";
import { ArchiveCard, ArchiveGrid, HeroIcon } from "../shared/ArchiveCard";
import { PageHeader, PrimaryCTAButton, SegmentedControl } from "../shared/PageHeader";
import { ImportButton } from "../shared/ImportButton";
import { EdgeSelect, type EdgeSelectOption } from "../shared/EdgeSelect";
import { WizardDrawer, type WizardStep } from "../shared/FormPrimitives";
import {
  EdgeTable, type EdgeColumn,
  TextCell, LeadAvatarCell, MonoCell, BadgeListCell,
} from "../shared/EdgeTable";

const FG = "'Figtree', sans-serif";

/** Demo-only: pad a seed array to at least 15 entries by cloning templates. */
function padTo15<T extends object>(items: T[], decorate: (clone: T, i: number) => T): T[] {
  if (items.length >= 15) return items;
  const out = [...items];
  let i = 1;
  while (out.length < 15) {
    const template = items[i % items.length];
    out.push(decorate({ ...template }, i));
    i++;
  }
  return out;
}

type Category = "uas" | "cuas" | "sensor";
type View = "cards" | "list";

/* ─── Demo-only dummy fillers (vary per record so no field renders a dash) ─── */
const UPDATED_BY   = ["Maj S. Jadhav", "Capt R. Nair", "Lt Col A. Menon", "Sgt P. Rao"];
const CUAS_FREQ    = ["2.4 GHz / 5.8 GHz", "433 MHz – 6 GHz", "GNSS L1/L2", "70 MHz – 6 GHz"];
const CUAS_METHOD  = ["Jamming", "Spoofing", "Kinetic", "DEW"];
const SENSOR_DEPLOY  = ["Fixed mast", "Vehicle-mounted", "Tripod", "Tower"];
const SENSOR_PROTOCOL = ["Asterix CAT-48", "RTSP", "AMQP", "Custom JSON"];
/** Stable per-record pick from a pool, keyed off the record id (varies rows). */
function pick(pool: string[], key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return pool[h % pool.length];
}

const CUAS_GEOMETRY = ["Hemisphere", "Sector", "Cone", "Beam"];

/* ─── Enumerable option pools for the Create/Edit wizards ─── */
const COUNTRY_OPTS          = ["India", "Pakistan", "Bangladesh", "China", "Nepal", "Bhutan", "Myanmar", "Sri Lanka", "Afghanistan"];
const UAS_CLASS_OPTS        = ["Quadcopter", "Hexacopter", "Fixed-wing", "VTOL", "Hybrid VTOL", "Loitering munition"];
const UAS_MANUFACTURER_OPTS = ["DJI", "Autel Robotics", "Skydio", "IdeaForge", "Parrot", "Elbit", "Bayraktar", "IAI · India", "DRDO"];
const UAS_MATERIAL_OPTS     = ["Carbon fibre", "Composite", "Aluminium", "Polymer"];
const UAS_PROPULSION_OPTS   = ["Electric", "Petrol", "Hybrid", "Turbine"];
const UAS_POWER_OPTS        = ["LiPo battery", "Li-ion battery", "Fuel cell", "Aviation fuel", "Hybrid"];
const UAS_NAVIGATION_OPTS   = ["GPS/GNSS", "INS", "GPS + INS", "Visual-inertial"];
const UAS_LINK_OPTS         = ["RF 2.4 GHz", "RF 5.8 GHz", "LTE", "SATCOM", "Mesh"];
// Payload & sensors are multi-valued — atomic options, joined into the stored
// comma string by FieldMulti.
const UAS_PAYLOAD_OPTS      = ["EO/IR", "SAR", "EW pod", "Munition", "Cargo"];
const UAS_PAYLOAD_SELECT_OPTS = ["None", ...UAS_PAYLOAD_OPTS];
const UAS_SENSORS_OPTS      = ["EO/IR", "IR", "SAR", "SIGINT", "Lidar"];

const CUAS_CLASS_OPTS        = ["Soft-kill", "Hard-kill", "Hybrid"];
const CUAS_DEPLOY_OPTS       = ["Vehicle Mounted", "Fixed", "Handheld", "Manpack", "Ground Launch"];
const CUAS_METHOD_OPTS       = ["RF Jamming", "GNSS Spoofing", "Kinetic", "DEW", "Net capture"];
const CUAS_FREQ_OPTS         = ["2.4 GHz / 5.8 GHz", "433 MHz – 6 GHz", "GNSS L1/L2", "70 MHz – 6 GHz", "DEW (optical)"];
const CUAS_GEOMETRY_OPTS     = ["Hemisphere", "Sector", "Cone", "Beam"];
const CUAS_DISTRIBUTION_OPTS = ["Uniform", "Directional", "Adaptive", "Layered", "Centerline"];
const CUAS_BEHAVIOUR_OPTS    = ["Continuous", "Pulsed", "Reactive", "Static", "Sweep", "Hold"];
const CUAS_POWER_OPTS        = ["Grid", "Generator", "Battery", "Vehicle"];
// Friendly labels, but store the wave-type CODE (consumed by the EW visualisers).
const CUAS_EMVIS_OPTS: EdgeSelectOption[] = [
  { label: "RF · composite",   value: "RF_COMPOSITE" },
  { label: "RF · omni",        value: "RF_OMNI" },
  { label: "RF · sector",      value: "RF_SECTOR" },
  { label: "RF · directional", value: "RF_DIRECTIONAL" },
  { label: "DEW · beam",       value: "DEW_BEAM" },
];
// Raw wave-type codes (for seeding `wave` / `emVisualisation` placeholder values).
const CUAS_EMVIS_CODES = CUAS_EMVIS_OPTS.map((o) => (typeof o === "string" ? o : o.value));

// Match the SensorKind union exactly — RADAR | RF | EO/IR.
const SENSOR_KIND_OPTS       = ["RADAR", "RF", "EO/IR"];
const SENSOR_MANUFACTURER_OPTS = ["BEL", "DRDO LRDE", "DLRL", "Tonbo Imaging", "Optronics India"];
const SENSOR_DEPLOY_OPTS     = ["Fixed mast", "Vehicle-mounted", "Tripod", "Tower", "Man-portable"];
const SENSOR_PROTOCOL_OPTS   = ["Asterix CAT-48", "RTSP", "AMQP", "Custom JSON", "MQTT"];
const SENSOR_FORMAT_OPTS     = ["Binary frames", "JSON", "NMEA", "Protobuf", "H.265 + KLV"];
const SENSOR_POWER_OPTS      = ["24V DC field PSU", "Grid", "Generator", "Battery"];
/** A field value that should never reach the UI (dash / empty / N/A placeholder). */
function isPlaceholder(v: unknown): boolean {
  if (v == null) return true;
  const s = String(v).trim();
  return s === "" || s === "—" || s.toUpperCase().startsWith("N/A");
}

/* ─── In-memory mutable copies of the seed catalogues ─── */
type CatMeta = { lastUpdatedBy?: string; lastUpdatedAt?: number; changeNote?: string };
type UasRecord  = UASAsset  & CatMeta;
type CuasRecord = CUASAsset & CatMeta;

/** Fill any C-UAS placeholder fields with plausible, varied dummy values. */
function fillCuas(a: CUASAsset & CatMeta, i: number): CuasRecord {
  const base = 600 + (i % 6) * 180;
  return {
    ...a,
    wave:     isPlaceholder(a.wave)     ? CUAS_EMVIS_CODES[i % CUAS_EMVIS_CODES.length] : a.wave,
    frequencyRange: isPlaceholder(a.frequencyRange) ? CUAS_FREQ[i % CUAS_FREQ.length] : a.frequencyRange,
    emVisualisation: isPlaceholder(a.emVisualisation)
      ? (isPlaceholder(a.wave) ? CUAS_EMVIS_CODES[i % CUAS_EMVIS_CODES.length] : a.wave)
      : a.emVisualisation,
    method:   isPlaceholder(a.method)   ? CUAS_METHOD[i % CUAS_METHOD.length]   : a.method,
    geometry: isPlaceholder(a.geometry) ? CUAS_GEOMETRY[i % CUAS_GEOMETRY.length] : a.geometry,
    distribution: isPlaceholder(a.distribution) ? CUAS_DISTRIBUTION_OPTS[i % CUAS_DISTRIBUTION_OPTS.length] : a.distribution,
    behavior:     isPlaceholder(a.behavior)     ? CUAS_BEHAVIOUR_OPTS[i % CUAS_BEHAVIOUR_OPTS.length] : a.behavior,
    coverageAz:   isPlaceholder(a.coverageAz)   ? "360" : a.coverageAz.replace(/[°\s]/g, ""),
    coverageEl:   isPlaceholder(a.coverageEl)   ? "90"  : a.coverageEl.replace(/[°\s]/g, ""),
    endurance:    isPlaceholder(a.endurance)    ? "Continuous" : a.endurance,
    lengthMm:  isPlaceholder(a.lengthMm)  ? String(base)        : a.lengthMm,
    breadthMm: isPlaceholder(a.breadthMm) ? String(base - 120)  : a.breadthMm,
    heightMm:  isPlaceholder(a.heightMm)  ? String(base - 240)  : a.heightMm,
    powerOutputW: isPlaceholder(a.powerOutputW)
      ? String((i % 4 + 1) * 1500)
      : a.powerOutputW,
    lastUpdatedBy: a.lastUpdatedBy ?? UPDATED_BY[i % UPDATED_BY.length],
  };
}

/** Fill any UAS placeholder physical/payload fields with varied dummy values. */
function fillUas(a: UASAsset & CatMeta, i: number): UasRecord {
  return {
    ...a,
    breadthMm: a.breadthMm ?? a.wingspanMm,
    heightMm:  a.heightMm ?? Math.round((a.lengthMm || 1000) * 0.35),
    payload:   isPlaceholder(a.payload) ? UAS_PAYLOAD_OPTS[i % UAS_PAYLOAD_OPTS.length] : a.payload,
    lastUpdatedBy: a.lastUpdatedBy ?? UPDATED_BY[i % UPDATED_BY.length],
  };
}

/** Fill any Sensor placeholder physical/identity fields with varied dummy values. */
function fillSensor(s: SensorType, i: number): SensorType {
  return {
    ...s,
    deployment: isPlaceholder(s.deployment)
      ? (isPlaceholder(s.deploymentNote) ? SENSOR_DEPLOY[i % SENSOR_DEPLOY.length] : s.deploymentNote)
      : s.deployment,
    weightKg:  s.weightKg  ?? (40 + (i % 6) * 15),
    lengthMm:  s.lengthMm  ?? (700 + (i % 5) * 120),
    breadthMm: s.breadthMm ?? (500 + (i % 5) * 90),
    heightMm:  s.heightMm  ?? (1200 + (i % 5) * 150),
  };
}

export function CombinedCataloguePage() {
  const { identity } = useOperator();
  const [active, setActive] = useState<Category | null>(null);
  const [view, setView]     = useState<View>("list");
  const [query, setQuery]   = useState("");

  const [uas,  setUas]  = useState<UasRecord[]>(() => padTo15(
    seedUas.map((a, i) => fillUas(a, i)),
    (a, i) => ({ ...fillUas(a, i), id: `${a.id}-${i + 1}`, assetId: `${a.assetId}-${i + 1}` }),
  ));
  const [cuas, setCuas] = useState<CuasRecord[]>(() => padTo15(
    seedCuas.map((a, i) => fillCuas(a, i)),
    (a, i) => ({ ...fillCuas(a, i), id: `${a.id}-${i + 1}`, assetTypeId: `${a.assetTypeId}-${i + 1}` }),
  ));

  const [editingUas,  setEditingUas]  = useState<UasRecord  | "new" | null>(null);
  const [editingCuas, setEditingCuas] = useState<CuasRecord | "new" | null>(null);
  const [editingSensor, setEditingSensor] = useState<SensorType | "new" | null>(null);
  const [viewingUas,  setViewingUas]  = useState<UasRecord  | null>(null);
  const [viewingCuas, setViewingCuas] = useState<CuasRecord | null>(null);
  const [viewingSensor, setViewingSensor] = useState<SensorType | null>(null);
  // Success confirmation after a create (shown once, with a View Details jump).
  const [created, setCreated] = useState<{ title: string; view: () => void } | null>(null);
  // Delete confirmation ("Are you sure…").
  const [confirmDel, setConfirmDel] = useState<{ type: string; label: string; run: () => void } | null>(null);

  // Re-render when the sensor-type store mutates (create / edit / remove)
  const [, forceSensors] = useState(0);
  useEffect(() => subscribeSensorTypes(() => forceSensors((v) => v + 1)), []);

  // TEMP (Figma capture): deep-link catalogue state via ?cat=&open=
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const cat = p.get("cat"); const open = p.get("open");
    if (cat === "uas" || cat === "cuas" || cat === "sensor") {
      setActive(cat as Category);
      if (open === "create") {
        if (cat === "uas") setEditingUas("new");
        else if (cat === "cuas") setEditingCuas("new");
        else setEditingSensor("new");
      } else if (open === "detail") {
        if (cat === "uas") setViewingUas(uas[0] ?? null);
        else if (cat === "cuas") setViewingCuas(cuas[0] ?? null);
        else setViewingSensor(getSensorTypes()[0] ?? null);
      }
    }
  }, []);

  const { can } = useOperator();
  const canEdit = can("catalogue.edit");

  if (!active) return <CatalogueArchive
    uasCount={uas.length} cuasCount={cuas.length} sensorCount={getSensorTypes().length}
    onPick={setActive} />;

  return (
    <>
      <CategoryDetail
        category={active}
        view={view} setView={setView}
        query={query} setQuery={setQuery}
        uas={uas} cuas={cuas}
        onBack={() => { setActive(null); setQuery(""); }}
        onNew={active === "uas"    ? () => setEditingUas("new")
              : active === "cuas"  ? () => setEditingCuas("new")
              : () => setEditingSensor("new")}
        onPickUas={(r) => setViewingUas(r)}
        onPickCuas={(r) => setViewingCuas(r)}
        onPickSensor={(r) => setViewingSensor(r)}
      />
      {viewingSensor && (
        <SensorTypeDetailPanel
          record={viewingSensor}
          onClose={() => setViewingSensor(null)}
          onEdit={canEdit ? () => { setViewingSensor(null); setEditingSensor(viewingSensor); } : undefined}
          onDelete={canEdit ? () => setConfirmDel({ type: "sensor model", label: viewingSensor.typeName, run: () => { removeSensorType(viewingSensor.id); setViewingSensor(null); } }) : undefined}
        />
      )}
      {editingSensor && (
        <SensorTypeForm
          record={editingSensor === "new" ? null : editingSensor}
          onClose={() => setEditingSensor(null)}
          onSave={(rec, note) => {
            const isNew = !getSensorTypes().some((s) => s.id === rec.id);
            addChange(rec.id, identity.name, isNew ? "Created" : (note?.trim() || "Edited"));
            upsertSensorType(rec);
            auditCatalogueEdit(
              { actorId: identity.role, actorName: identity.name, actorRole: identity.role },
              rec.id, rec.typeName,
              isNew ? { created: true } : { typeName: rec.typeName },
              { typeName: rec.typeName, kind: rec.kind },
              note,
            );
            setEditingSensor(null);
            if (isNew) setCreated({ title: "New Sensor Model Created", view: () => setViewingSensor(rec) });
          }}
        />
      )}
      {viewingUas && (
        <UasTypeDetailPanel
          record={viewingUas}
          onClose={() => setViewingUas(null)}
          onEdit={canEdit ? () => { setViewingUas(null); setEditingUas(viewingUas); } : undefined}
          onDelete={canEdit ? () => setConfirmDel({ type: "UAS model", label: viewingUas.name, run: () => { setUas((arr) => arr.filter((r) => r.assetId !== viewingUas.assetId)); setViewingUas(null); } }) : undefined}
        />
      )}
      {viewingCuas && (
        <CuasTypeDetailPanel
          record={viewingCuas}
          onClose={() => setViewingCuas(null)}
          onEdit={canEdit ? () => { setViewingCuas(null); setEditingCuas(viewingCuas); } : undefined}
          onDelete={canEdit ? () => setConfirmDel({ type: "C-UAS model", label: viewingCuas.name, run: () => { setCuas((arr) => arr.filter((r) => r.assetTypeId !== viewingCuas.assetTypeId)); setViewingCuas(null); } }) : undefined}
        />
      )}
      {editingUas && (
        <UasTypeForm
          record={editingUas === "new" ? null : editingUas}
          onClose={() => setEditingUas(null)}
          onSave={(rec, note) => {
            const before = uas.find((a) => a.id === rec.id) ?? null;
            const stamped: UasRecord = {
              ...rec,
              lastUpdatedBy: identity.name,
              lastUpdatedAt: Date.now(),
              changeNote: note,
            };
            addChange(rec.assetId, identity.name, before ? (note?.trim() || "Edited") : "Created");
            setUas((arr) => {
              const idx = arr.findIndex((a) => a.id === rec.id);
              return idx === -1 ? [stamped, ...arr] : arr.map((a, i) => i === idx ? stamped : a);
            });
            auditCatalogueEdit(
              { actorId: identity.role, actorName: identity.name, actorRole: identity.role },
              rec.id, rec.name,
              before ? { name: before.name } : { created: true },
              { name: rec.name },
              note,
            );
            setEditingUas(null);
            if (!before) setCreated({ title: "New UAV Model Created", view: () => setViewingUas(stamped) });
          }}
        />
      )}
      {editingCuas && (
        <CuasTypeForm
          record={editingCuas === "new" ? null : editingCuas}
          onClose={() => setEditingCuas(null)}
          onSave={(rec, note) => {
            const before = cuas.find((a) => a.id === rec.id) ?? null;
            const stamped: CuasRecord = {
              ...rec,
              lastUpdatedBy: identity.name,
              lastUpdatedAt: Date.now(),
              changeNote: note,
            };
            addChange(rec.assetTypeId, identity.name, before ? (note?.trim() || "Edited") : "Created");
            setCuas((arr) => {
              const idx = arr.findIndex((a) => a.id === rec.id);
              return idx === -1 ? [stamped, ...arr] : arr.map((a, i) => i === idx ? stamped : a);
            });
            auditCatalogueEdit(
              { actorId: identity.role, actorName: identity.name, actorRole: identity.role },
              rec.id, rec.name,
              before ? { name: before.name } : { created: true },
              { name: rec.name },
              note,
            );
            setEditingCuas(null);
            if (!before) setCreated({ title: "New C-UAS Model Created", view: () => setViewingCuas(stamped) });
          }}
        />
      )}
      {created && (
        <CreatedDialog
          title={created.title}
          onClose={() => setCreated(null)}
          onViewDetails={() => { const v = created.view; setCreated(null); v(); }}
        />
      )}
      {confirmDel && (
        <RemoveDialog
          open
          recordTypeLabel={confirmDel.type}
          recordLabel={confirmDel.label}
          warningText="Removing a catalogue model is audited. Record why it is being deleted."
          onConfirm={() => { const r = confirmDel.run; setConfirmDel(null); r(); }}
          onCancel={() => setConfirmDel(null)}
        />
      )}
    </>
  );
}

/* ===================================================================
   ARCHIVE LANDING — two hero cards
   =================================================================== */
function CatalogueArchive({
  uasCount, cuasCount, sensorCount, onPick,
}: { uasCount: number; cuasCount: number; sensorCount: number; onPick: (c: Category) => void }) {
  const groups: Array<{
    id: Category; title: string; description: string;
    accent: string; accentSecondary: string;
    Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  }> = [
    {
      id: "uas",
      title: "UAS",
      description: "Friendly and adversary unmanned aerial system models — class, envelope, payload, sensors and RF signature.",
      accent: "#3b82f6", accentSecondary: "#1d4ed8",
      Icon: PlaneTakeoff,
    },
    {
      id: "cuas",
      title: "C-UAS",
      description: "Counter-UAS system models — capability class, engagement range, wave treatment, frequency, and beam shape.",
      accent: "#bf00ff", accentSecondary: "#7e22ce",
      Icon: Shield,
    },
    {
      id: "sensor",
      title: "Sensors",
      description: "Integrated sensor models — Active Radar, Passive RF, EO/IR. Coverage envelope, protocols, and integration metadata.",
      accent: "#0ea5e9", accentSecondary: "#0369a1",
      Icon: Radio,
    },
  ];

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG, color: "var(--foreground)" }}>
      <PageHeader
        breadcrumbs={[{ label: "Catalogue" }]}
        title="Catalogue"
        subtitle="Operational model definitions for UAS, C-UAS, and Sensor systems"
        showAvatar={false}
      />
      <div style={{
        flex: 1, overflow: "auto",
        backgroundColor: "var(--background)",
        padding: "24px 28px",
      }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <ArchiveGrid>
          {groups.map((g) => (
            <ArchiveCard key={g.id}
              title={g.title}
              description={g.description}
              accent={g.accent}
              accentSecondary={g.accentSecondary}
              hero={<HeroIcon Icon={g.Icon} accent={g.accent} />}
              onClick={() => onPick(g.id)}
            />
          ))}
        </ArchiveGrid>
      </div>
      </div>
    </div>
  );
}

/* ===================================================================
   CATEGORY DETAIL
   =================================================================== */
function CategoryDetail({
  category, view, setView, query, setQuery, uas, cuas,
  onBack, onNew, onPickUas, onPickCuas, onPickSensor,
}: {
  category: Category;
  view: View; setView: (v: View) => void;
  query: string; setQuery: (q: string) => void;
  uas: UasRecord[]; cuas: CuasRecord[];
  onBack: () => void;
  onNew?: () => void;
  onPickUas: (r: UasRecord) => void;
  onPickCuas: (r: CuasRecord) => void;
  onPickSensor: (r: SensorType) => void;
}) {
  const { can } = useOperator();
  const canEdit = can("catalogue.edit");
  const meta = category === "uas"
    ? { title: "UAS",    accent: "#3b82f6", newLabel: "New UAS Model",
        placeholder: "Search UAS by name, manufacturer, class…",
        blurb: "Friendly and adversary UAS models — class, envelope, payload, sensors and RF signature." }
    : category === "cuas"
    ? { title: "C-UAS",  accent: "#bf00ff", newLabel: "New C-UAS Model",
        placeholder: "Search C-UAS by name, manufacturer, method…",
        blurb: "Counter-UAS system models — capability class, engagement range, wave treatment, frequency, and beam shape." }
    : { title: "Sensors", accent: "#0ea5e9", newLabel: "New Sensor Model",
        placeholder: "Search sensors by name, make, kind, protocol…",
        blurb: "Integrated sensor models — coverage envelope, protocols, and integration metadata." };

  // Single source of truth for filtering — drives both the table rows and the
  // "Entries N" count pill in the header.
  const q = query.trim().toLowerCase();
  const filteredUas = useMemo(() => {
    if (!q) return uas;
    return uas.filter((a) =>
      a.name.toLowerCase().includes(q) ||
      a.manufacturer.toLowerCase().includes(q) ||
      a.assetClass.toLowerCase().includes(q) ||
      a.assetId.toLowerCase().includes(q)
    );
  }, [q, uas]);
  const filteredCuas = useMemo(() => {
    if (!q) return cuas;
    return cuas.filter((a) =>
      a.name.toLowerCase().includes(q) ||
      a.manufacturer.toLowerCase().includes(q) ||
      a.assetClass.toLowerCase().includes(q) ||
      (a.wave ?? "").toLowerCase().includes(q) ||
      a.assetTypeId.toLowerCase().includes(q)
    );
  }, [q, cuas]);
  const filteredSensors = useMemo(() => {
    const all = getSensorTypes().map((s, i) => fillSensor(s, i));
    if (!q) return all;
    return all.filter((s) =>
      s.typeName.toLowerCase().includes(q) ||
      s.make.toLowerCase().includes(q) ||
      s.model.toLowerCase().includes(q) ||
      s.kind.toLowerCase().includes(q) ||
      s.outputProtocol.toLowerCase().includes(q)
    );
  }, [q, /* re-run on store mutation via parent forceSensors */ getSensorTypes().length]);

  const count = category === "uas" ? filteredUas.length
    : category === "cuas" ? filteredCuas.length
    : filteredSensors.length;

  // Per-category empty state — distinct icon / accent / copy / CTA. Adapts
  // between "category is empty" (offer to add the first model) and "search
  // returned nothing" (offer to clear the filter).
  const searching = q.length > 0;
  const emptyIcon = category === "uas" ? <PlaneTakeoff size={26} />
    : category === "cuas" ? <Shield size={26} /> : <Radio size={26} />;
  const emptyDesc = category === "uas"
    ? "Add your first UAS model — class, envelope, payload and RF signature — to start the catalogue."
    : category === "cuas"
    ? "Add your first C-UAS model — capability class, engagement range, wave treatment and beam shape."
    : "Add your first sensor model — coverage envelope, output protocols and integration metadata.";
  const emptyNode = (
    <CatalogueEmptyState
      icon={searching ? <Search size={26} /> : emptyIcon}
      accent={meta.accent}
      title={searching ? `No matches for “${query.trim()}”` : `No ${meta.title} models yet`}
      description={searching ? `No ${meta.title} models match your search. Try another term or clear the filter.` : emptyDesc}
      actionLabel={!searching && canEdit && onNew ? meta.newLabel : undefined}
      onAction={onNew}
      onClearSearch={searching ? () => setQuery("") : undefined}
    />
  );

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG, color: "var(--foreground)" }}>
      <PageHeader
        breadcrumbs={[{ label: "Catalogue", onClick: onBack }, { label: meta.title }]}
        title={meta.title}
        count={count}
        subtitle={meta.blurb}
        rightActions={canEdit
          ? <>
              <ImportButton />
              {onNew && (
                <PrimaryCTAButton
                  icon={<Plus style={{ width: 16, height: 16 }} />}
                  label={meta.newLabel}
                  onClick={onNew}
                />
              )}
            </>
          : undefined}
        search={{ value: query, onChange: setQuery, placeholder: meta.placeholder }}
        showAvatar={false}
      />
      <div style={{
        flex: 1, overflow: "auto",
        backgroundColor: "var(--background)",
        padding: "20px 24px",
      }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {category === "uas"    && <UasView    view={view} items={filteredUas}  onPick={onPickUas}  empty={emptyNode} />}
        {category === "cuas"   && <CuasView   view={view} items={filteredCuas} onPick={onPickCuas} empty={emptyNode} />}
        {category === "sensor" && <SensorView items={filteredSensors} onPick={onPickSensor} empty={emptyNode} />}
      </div>
      </div>
    </div>
  );
}

/* ===================================================================
   LIST + CARD VIEWS
   =================================================================== */
/* Per-category empty state — shown when a catalogue list has no rows (either
   the category is empty, or a search returned nothing). Category-specific icon,
   accent, copy and CTA are supplied by the caller. */
function CatalogueEmptyState({ icon, accent, title, description, actionLabel, onAction, onClearSearch }: {
  icon: React.ReactNode; accent: string; title: string; description: string;
  actionLabel?: string; onAction?: () => void; onClearSearch?: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "56px 24px", fontFamily: FG }}>
      <div style={{
        width: 56, height: 56, borderRadius: 14, marginBottom: 18,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        background: `${accent}14`, border: `1px solid ${accent}33`, color: accent,
      }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>{title}</div>
      <div style={{ fontSize: 13, color: "var(--muted-foreground)", maxWidth: 380, lineHeight: 1.55, marginTop: 8 }}>{description}</div>
      {actionLabel && onAction && (
        <button onClick={onAction} style={{
          marginTop: 22, display: "inline-flex", alignItems: "center", gap: 8,
          padding: "10px 16px", borderRadius: "var(--radius-button)",
          border: `1px solid ${accent}`, background: accent, color: "#fff",
          fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: FG,
        }}><Plus size={16} /> {actionLabel}</button>
      )}
      {onClearSearch && (
        <button onClick={onClearSearch} style={{
          marginTop: 16, padding: "8px 14px", borderRadius: "var(--radius-button)",
          border: "1px solid var(--edge-gray-300)", background: "var(--card)", color: "var(--foreground)",
          fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: FG,
        }}>Clear search</button>
      )}
    </div>
  );
}

function UasView({ view, items, onPick, empty }: {
  view: View; items: UasRecord[];
  onPick: (r: UasRecord) => void;
  empty?: React.ReactNode;
}) {
  const filtered = items;

  if (filtered.length === 0 && empty) return <>{empty}</>;

  if (view === "cards") {
    return (
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        gap: 12,
      }}>
        {filtered.map((a) => (
          <CatCard key={a.id} accent="#3b82f6"
            id={a.assetId} title={a.name} subtitle={a.manufacturer}
            chip={a.assetClass}
            rows={[
              { k: "Deployment", v: a.deployment },
              { k: "Range",      v: `${(a.rangeM / 1000).toFixed(0)} km` },
              { k: "Endurance",  v: `${a.enduranceMin} min` },
              { k: "Altitude",   v: `${a.altitudeM.toLocaleString()} m` },
              { k: "Sensors",    v: a.sensors },
            ]}
            footer={a.lastUpdatedAt ? `Updated ${new Date(a.lastUpdatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : undefined}
            onOpen={() => onPick(a)}
          />
        ))}
      </div>
    );
  }

  return (
    <EdgeTable<UasRecord>
      columns={UAS_COLUMNS}
      rows={filtered}
      rowKey={(a) => a.id}
      onRowClick={onPick}
      emptyState={empty ?? "No UAS models match your search."}
    />
  );
}

const UAS_COLUMNS: EdgeColumn<UasRecord>[] = [
  { id: "assetId", header: "ID", sortable: true, sortAccessor: (a) => a.assetId, cell: (a) => <MonoCell id={a.assetId} /> },
  {
    id: "name", header: "Name",
    sortable: true, sortAccessor: (a) => (a.name ?? "").toLowerCase(),
    cell: (a) => <LeadAvatarCell name={a.name} />,
  },
  { id: "country", header: "Country", filterable: true, filterAccessor: (a) => a.country ?? "India", cell: (a) => <TextCell primary={a.country ?? "India"} /> },
  {
    id: "class", header: "Class",
    filterable: true, filterAccessor: (a) => a.assetClass,
    cell: (a) => <BadgeListCell items={[{ label: a.assetClass, family: "info" }]} />,
  },
  { id: "range", header: "Range", sortable: true, sortAccessor: (a) => a.rangeM ?? 0, cell: (a) => <TextCell primary={`${(a.rangeM / 1000).toFixed(0)} km`} /> },
  { id: "maxSpeed", header: "Max Speed", cell: (a) => <TextCell primary={`${a.maxSpeedMs} km/h`} /> },
];

function CuasView({ view, items, onPick, empty }: {
  view: View; items: CuasRecord[];
  onPick: (r: CuasRecord) => void;
  empty?: React.ReactNode;
}) {
  const filtered = items;

  if (filtered.length === 0 && empty) return <>{empty}</>;

  if (view === "cards") {
    return (
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        gap: 12,
      }}>
        {filtered.map((a) => (
          <CatCard key={a.id} accent="#bf00ff"
            id={a.assetTypeId} title={a.name} subtitle={a.manufacturer}
            chip={a.assetClass}
            rows={[
              { k: "Deployment", v: a.deployment },
              { k: "Range",      v: `${a.rangeM.toLocaleString()} m` },
              { k: "Wave",       v: a.wave },
              { k: "Geometry",   v: a.geometry },
              { k: "Power",      v: `${a.powerOutputW} W` },
            ]}
            footer={a.lastUpdatedAt ? `Updated ${new Date(a.lastUpdatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : undefined}
            onOpen={() => onPick(a)}
          />
        ))}
      </div>
    );
  }

  return (
    <EdgeTable<CuasRecord>
      columns={CUAS_COLUMNS}
      rows={filtered}
      rowKey={(a) => a.id}
      onRowClick={onPick}
      emptyState={empty ?? "No C-UAS models match your search."}
    />
  );
}

const CUAS_COLUMNS: EdgeColumn<CuasRecord>[] = [
  { id: "assetTypeId", header: "ID", sortable: true, sortAccessor: (a) => a.assetTypeId, cell: (a) => <MonoCell id={a.assetTypeId} /> },
  {
    id: "name", header: "Name",
    sortable: true, sortAccessor: (a) => (a.name ?? "").toLowerCase(),
    cell: (a) => <LeadAvatarCell name={a.name} />,
  },
  { id: "country", header: "Country", filterable: true, filterAccessor: (a) => a.country ?? "India", cell: (a) => <TextCell primary={a.country ?? "India"} /> },
  {
    id: "class", header: "Class",
    filterable: true, filterAccessor: (a) => a.assetClass,
    cell: (a) => <BadgeListCell items={[{ label: a.assetClass, family: "purple" }]} />,
  },
  { id: "range", header: "Range", align: "right", sortable: true, sortAccessor: (a) => a.rangeM ?? 0, cell: (a) => <TextCell primary={`${a.rangeM.toLocaleString()} m`} /> },
  {
    id: "frequencyRange", header: "Frequency Range",
    filterable: true, filterAccessor: (a) => isPlaceholder(a.frequencyRange) ? pick(CUAS_FREQ, a.id) : a.frequencyRange!,
    cell: (a) => <TextCell primary={isPlaceholder(a.frequencyRange) ? pick(CUAS_FREQ, a.id) : a.frequencyRange!} />,
  },
  {
    id: "method", header: "Method",
    filterable: true, filterAccessor: (a) => isPlaceholder(a.method) ? pick(CUAS_METHOD, a.id) : a.method,
    cell: (a) => <TextCell primary={isPlaceholder(a.method) ? pick(CUAS_METHOD, a.id) : a.method} />,
  },
];

function SensorView({ items, onPick, empty }: {
  items: SensorType[];
  onPick: (r: SensorType) => void;
  empty?: React.ReactNode;
}) {
  return (
    <EdgeTable<SensorType>
      columns={SENSOR_COLUMNS}
      rows={items}
      rowKey={(s) => s.id}
      onRowClick={onPick}
      emptyState={empty ?? "No sensor models match your search."}
    />
  );
}

const SENSOR_COLUMNS: EdgeColumn<SensorType>[] = [
  { id: "id", header: "ID", sortable: true, sortAccessor: (s) => s.id, cell: (s) => <MonoCell id={s.id} /> },
  {
    id: "typeName", header: "Name",
    sortable: true, sortAccessor: (s) => (s.typeName ?? "").toLowerCase(),
    cell: (s) => <LeadAvatarCell name={s.typeName} />,
  },
  { id: "country", header: "Country", filterable: true, filterAccessor: (s) => s.country ?? "India", cell: (s) => <TextCell primary={s.country ?? "India"} /> },
  {
    id: "kind", header: "Type",
    filterable: true, filterAccessor: (s) => s.kind,
    cell: (s) => <BadgeListCell items={[{ label: s.kind, family: "cyan" }]} />,
  },
  {
    id: "deployment", header: "Deployment",
    filterable: true, filterAccessor: (s) => isPlaceholder(s.deployment) ? pick(SENSOR_DEPLOY, s.id) : s.deployment!,
    cell: (s) => <TextCell primary={isPlaceholder(s.deployment) ? pick(SENSOR_DEPLOY, s.id) : s.deployment!} />,
  },
  { id: "range", header: "Range", align: "right", sortable: true, sortAccessor: (s) => s.typicalRangeKm ?? 0, cell: (s) => <TextCell primary={`${s.typicalRangeKm} km`} /> },
];

/* ===================================================================
   CREATE / EDIT FORMS — slide-over drawer
   =================================================================== */
function UasTypeForm({
  record, onClose, onSave,
}: {
  record: UasRecord | null;
  onClose: () => void;
  onSave: (r: UasRecord, changeNote: string) => void;
}) {
  const isEdit = !!record;
  const [d, setD] = useState<UasRecord>(() => record ?? blankUas());
  const [note, setNote] = useState("");

  const steps: WizardStep[] = [
    {
      title: "Identity",
      canNext: d.name.trim().length > 0,
      content: (
        <>
          <Field label="Name" value={d.name} onChange={(v) => setD({ ...d, name: v })} required placeholder="e.g. Heron Mk-II" />
          <Field label="Manufacturer" value={d.manufacturer} onChange={(v) => setD({ ...d, manufacturer: v })} placeholder="e.g. IAI · DRDO" />
          <FieldMultiSelect label="Country" value={d.country ?? "India"} onChange={(v) => setD({ ...d, country: v })} options={COUNTRY_OPTS} />
          <FieldSelect label="Class" value={d.assetClass} onChange={(v) => setD({ ...d, assetClass: v })} options={UAS_CLASS_OPTS} />
        </>
      ),
    },
    {
      title: "Physical",
      content: (
        <>
          <Row>
            <FieldNum label="Weight (kg)"  value={d.weightG}    onChange={(v) => setD({ ...d, weightG: v })} placeholder="e.g. 1800" />
            <FieldNum label="Length (m)"   value={d.lengthMm}   onChange={(v) => setD({ ...d, lengthMm: v })} placeholder="e.g. 8.5" />
            <FieldNum label="Breadth (m)"  value={d.breadthMm ?? 0} onChange={(v) => setD({ ...d, breadthMm: v })} placeholder="e.g. 2.4" />
            <FieldNum label="Height (m)"   value={d.heightMm ?? 0}  onChange={(v) => setD({ ...d, heightMm: v })} placeholder="e.g. 0.6" />
          </Row>
          <FieldSelect label="Material"   value={d.material}   onChange={(v) => setD({ ...d, material: v })} options={UAS_MATERIAL_OPTS} />
          <FieldSelect label="Propulsion" value={d.propulsion} onChange={(v) => setD({ ...d, propulsion: v })} options={UAS_PROPULSION_OPTS} />
          <FieldMultiSelect label="Payload" value={d.payload ?? ""} onChange={(v) => setD({ ...d, payload: v })} options={UAS_PAYLOAD_OPTS} />
        </>
      ),
    },
    {
      title: "Specifications",
      content: (
        <>
          <FieldSelect label="Power Source" value={d.powerSource} onChange={(v) => setD({ ...d, powerSource: v })} options={UAS_POWER_OPTS} />
          <Row>
            <FieldNum label="Range (km)"         value={d.rangeM}       onChange={(v) => setD({ ...d, rangeM: v })} placeholder="e.g. 8000" />
            <FieldNum label="Endurance (hr)"     value={d.enduranceMin} onChange={(v) => setD({ ...d, enduranceMin: v })} placeholder="e.g. 24" />
          </Row>
          <Row>
            <FieldNum label="Max Speed (km/h)"    value={d.maxSpeedMs}    onChange={(v) => setD({ ...d, maxSpeedMs: v })} placeholder="e.g. 160" />
            <FieldNum label="Cruise Speed (km/h)" value={d.cruiseSpeedMs} onChange={(v) => setD({ ...d, cruiseSpeedMs: v })} placeholder="e.g. 100" />
            <FieldNum label="Max Altitude (m AGL)" value={d.altitudeM}   onChange={(v) => setD({ ...d, altitudeM: v })} placeholder="e.g. 5500" />
          </Row>
        </>
      ),
    },
    {
      title: "Engagement",
      content: (
        <>
          <FieldMultiSelect label="Sensors" value={d.sensors ?? ""} onChange={(v) => setD({ ...d, sensors: v })} options={UAS_SENSORS_OPTS} />
          <FieldSelect label="GCS Link"   value={d.link}       onChange={(v) => setD({ ...d, link: v })} options={UAS_LINK_OPTS} />
          <FieldSelect label="Navigation" value={d.navigation} onChange={(v) => setD({ ...d, navigation: v })} options={UAS_NAVIGATION_OPTS} />
        </>
      ),
    },
    {
      title: "Change summary",
      content: (
        <Field label="Note (for audit log)" value={note} onChange={setNote}
          placeholder={isEdit ? "Why this change?" : "Initial creation"} />
      ),
    },
  ];

  return (
    <WizardDrawer
      title={isEdit ? `Edit UAS Model · ${record!.assetId}` : "New UAS Model"}
      completeLabel={isEdit ? "Save Changes" : "Submit"}
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave(d, note)}
    />
  );
}

function CuasTypeForm({
  record, onClose, onSave,
}: {
  record: CuasRecord | null;
  onClose: () => void;
  onSave: (r: CuasRecord, changeNote: string) => void;
}) {
  const isEdit = !!record;
  const [d, setD] = useState<CuasRecord>(() => record ?? blankCuas());
  const [note, setNote] = useState("");

  const steps: WizardStep[] = [
    {
      title: "Identity",
      canNext: d.name.trim().length > 0,
      content: (
        <>
          <Field label="Name" value={d.name} onChange={(v) => setD({ ...d, name: v })} required placeholder="e.g. Mark-1 EW Jammer" />
          <Field label="Manufacturer" value={d.manufacturer} onChange={(v) => setD({ ...d, manufacturer: v })} placeholder="e.g. BEL · DRDO" />
          <FieldMultiSelect label="Country" value={d.country ?? "India"} onChange={(v) => setD({ ...d, country: v })} options={COUNTRY_OPTS} />
          <FieldSelect label="Class" value={d.assetClass} onChange={(v) => setD({ ...d, assetClass: v })} options={CUAS_CLASS_OPTS} />
          <FieldSelect label="Deployment" value={d.deployment} onChange={(v) => setD({ ...d, deployment: v })} options={CUAS_DEPLOY_OPTS} />
        </>
      ),
    },
    {
      title: "Physical",
      content: (
        <Row>
          <FieldText label="Weight (kg)"  numeric value={d.weightKg}        onChange={(v) => setD({ ...d, weightKg: v })} placeholder="e.g. 450" />
          <FieldText label="Length (m)"   numeric value={d.lengthMm ?? ""}  onChange={(v) => setD({ ...d, lengthMm: v })} placeholder="e.g. 1.8" />
          <FieldText label="Breadth (m)"  numeric value={d.breadthMm ?? ""} onChange={(v) => setD({ ...d, breadthMm: v })} placeholder="e.g. 1.2" />
          <FieldText label="Height (m)"   numeric value={d.heightMm ?? ""}  onChange={(v) => setD({ ...d, heightMm: v })} placeholder="e.g. 0.9" />
        </Row>
      ),
    },
    {
      title: "Specifications",
      content: (
        <>
          <FieldSelect label="Power Source" value={d.powerSource} onChange={(v) => setD({ ...d, powerSource: v })} options={CUAS_POWER_OPTS} />
          <Row>
            <FieldText label="Peak Power (kW)" numeric value={d.powerOutputW} onChange={(v) => setD({ ...d, powerOutputW: v })} placeholder="e.g. 1.5" />
            <FieldNum  label="Range (m)"       value={d.rangeM}       onChange={(v) => setD({ ...d, rangeM: v })} placeholder="e.g. 3000" />
          </Row>
          <FieldText label="Endurance (hr)" numeric value={d.endurance} onChange={(v) => setD({ ...d, endurance: v })} placeholder="e.g. 6" />
        </>
      ),
    },
    {
      title: "Engagement",
      content: (
        <>
          <FieldMultiSelect label="Frequency Range" value={d.frequencyRange ?? ""} onChange={(v) => setD({ ...d, frequencyRange: v })} options={CUAS_FREQ_OPTS} />
          <Row>
            <FieldSelect label="Geometry"     value={d.geometry}     onChange={(v) => setD({ ...d, geometry: v })} options={CUAS_GEOMETRY_OPTS} />
            <FieldSelect label="Distribution" value={d.distribution} onChange={(v) => setD({ ...d, distribution: v })} options={CUAS_DISTRIBUTION_OPTS} />
          </Row>
          <FieldSelect label="Behavior"     value={d.behavior}     onChange={(v) => setD({ ...d, behavior: v })} options={CUAS_BEHAVIOUR_OPTS} />
          <Row>
            <FieldText label="Coverage Az (deg)" numeric value={d.coverageAz} onChange={(v) => setD({ ...d, coverageAz: v })} placeholder="e.g. 360" />
            <FieldText label="Coverage El (deg)" numeric value={d.coverageEl} onChange={(v) => setD({ ...d, coverageEl: v })} placeholder="e.g. 90" />
          </Row>
        </>
      ),
    },
    {
      title: "Change summary",
      content: (
        <Field label="Note (for audit log)" value={note} onChange={setNote}
          placeholder={isEdit ? "Why this change?" : "Initial creation"} />
      ),
    },
  ];

  return (
    <WizardDrawer
      title={isEdit ? `Edit C-UAS Model · ${record!.assetTypeId}` : "New C-UAS Model"}
      completeLabel={isEdit ? "Save Changes" : "Submit"}
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave(d, note)}
    />
  );
}

function SensorTypeForm({
  record, onClose, onSave,
}: {
  record: SensorType | null;
  onClose: () => void;
  onSave: (r: SensorType, changeNote: string) => void;
}) {
  const isEdit = !!record;
  const [d, setD] = useState<SensorType>(() => record ?? blankSensorType());
  const [note, setNote] = useState("");

  const steps: WizardStep[] = [
    {
      title: "Identity",
      canNext: d.typeName.trim().length > 0 && String(d.kind).trim().length > 0,
      content: (
        <>
          <Field label="Name" value={d.typeName} onChange={(v) => setD({ ...d, typeName: v })} required
            placeholder="e.g. Pirada S-band Radar" />
          <Field label="Manufacturer" value={d.make}
            onChange={(v) => setD({ ...d, make: v })} placeholder="e.g. BEL · DRDO LRDE" />
          <FieldMultiSelect label="Country" value={d.country ?? "India"}
            onChange={(v) => setD({ ...d, country: v })} options={COUNTRY_OPTS} />
          <FieldSelect label="Type" value={d.kind}
            onChange={(v) => setD({ ...d, kind: v as SensorType["kind"] })} required
            options={SENSOR_KIND_OPTS} />
          <FieldSelect label="Deployment" value={d.deployment ?? ""}
            onChange={(v) => setD({ ...d, deployment: v })} options={SENSOR_DEPLOY_OPTS} />
        </>
      ),
    },
    {
      title: "Physical",
      content: (
        <Row>
          <FieldNum label="Weight (kg)"  value={d.weightKg ?? 0}  onChange={(v) => setD({ ...d, weightKg: v })} placeholder="e.g. 60" />
          <FieldNum label="Length (m)"   value={d.lengthMm ?? 0}  onChange={(v) => setD({ ...d, lengthMm: v })} placeholder="e.g. 0.9" />
          <FieldNum label="Breadth (m)"  value={d.breadthMm ?? 0} onChange={(v) => setD({ ...d, breadthMm: v })} placeholder="e.g. 0.6" />
          <FieldNum label="Height (m)"   value={d.heightMm ?? 0}  onChange={(v) => setD({ ...d, heightMm: v })} placeholder="e.g. 1.2" />
        </Row>
      ),
    },
    {
      title: "Specifications",
      content: (
        <>
          <FieldSelect label="Power Source"  value={d.powerSource ?? ""}
            onChange={(v) => setD({ ...d, powerSource: v })} options={SENSOR_POWER_OPTS} />
          <FieldNum label="Range (km)"  value={d.typicalRangeKm}
            onChange={(v) => setD({ ...d, typicalRangeKm: v })} placeholder="e.g. 30" />
          <Row>
            <FieldNum label="Coverage Az (deg)"  value={d.azimuthCoverageDeg}
              onChange={(v) => setD({ ...d, azimuthCoverageDeg: v })} placeholder="e.g. 360" />
            <FieldNum label="Coverage El (deg)"  value={d.elevationCoverageDeg ?? 0}
              onChange={(v) => setD({ ...d, elevationCoverageDeg: v })} placeholder="e.g. 30" />
          </Row>
        </>
      ),
    },
    {
      title: "Data",
      content: (
        <Row>
          <FieldSelect label="Data Format" value={d.dataFormat ?? ""}
            onChange={(v) => setD({ ...d, dataFormat: v })} options={SENSOR_FORMAT_OPTS} />
          <FieldSelect label="Output Protocol" value={d.outputProtocol}
            onChange={(v) => setD({ ...d, outputProtocol: v })} required
            options={SENSOR_PROTOCOL_OPTS} />
        </Row>
      ),
    },
    {
      title: "Change summary",
      content: (
        <Field label="Note (for audit log)" value={note} onChange={setNote}
          placeholder={isEdit ? "Why this change?" : "Initial creation"} />
      ),
    },
  ];

  return (
    <WizardDrawer
      title={isEdit ? `Edit Sensor Model · ${record!.id}` : "New Sensor Model"}
      completeLabel={isEdit ? "Save Changes" : "Submit"}
      steps={steps}
      onClose={onClose}
      onComplete={() => onSave(d, note)}
    />
  );
}

function blankSensorType(): SensorType {
  return {
    id: shortId("SEN"),
    typeName: "",
    make: "", model: "",
    country: "India",
    kind: "RADAR",
    deployment: "",
    weightKg: 0, lengthMm: 0, breadthMm: 0, heightMm: 0,
    typicalRangeKm: 30,
    azimuthCoverageDeg: 360,
    elevationCoverageDeg: 30,
    outputProtocol: "",
    dataFormat: "",
    powerSource: "",
  };
}

/* ===================================================================
   SHARED PRIMITIVES
   =================================================================== */
function Row({ children }: { children: React.ReactNode }) {
  // One field per line (full width) to match the 360px form spec.
  return <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>{children}</div>;
}

const formLabel: React.CSSProperties = {
  fontSize: 14, fontWeight: 500, color: "#475467", marginBottom: 8,
};
const formInput: React.CSSProperties = {
  width: "100%", height: 44, boxSizing: "border-box",
  padding: "0 16px", borderRadius: "var(--radius-button)",
  border: "1px solid var(--edge-gray-300)",
  backgroundColor: "#fff", color: "#1d2939",
  boxShadow: "var(--edge-shadow-hairline)",
  fontFamily: FG, fontSize: 14,
  outline: "none",
};
function Field({ label, value, onChange, placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; required?: boolean;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}{required && <span style={{ color: "#dc2626" }}> *</span>}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} style={formInput} />
    </label>
  );
}
function FieldSelect({ label, value, onChange, options, required }: {
  label: string; value: string; onChange: (v: string) => void;
  options: EdgeSelectOption[]; required?: boolean;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}{required && <span style={{ color: "#dc2626" }}> *</span>}</span>
      <EdgeSelect value={value} onChange={onChange} options={options} placeholder="Select…" />
    </label>
  );
}

/** Multi-select chips — toggle atomic options; stores a ", "-joined string. */
/* Multi-select rendered as a dropdown — selected values comma-joined, each
   option a row with a right-aligned checkbox. Menu is fixed-positioned so it
   isn't clipped by the form's scroll container. */
function FieldMultiSelect({ label, value, onChange, options, placeholder = "Select…" }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selected = value ? value.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const toggle = (opt: string) => {
    const next = selected.includes(opt) ? selected.filter((s) => s !== opt) : [...selected, opt];
    onChange(next.join(", "));
  };
  const openMenu = () => { setRect(triggerRef.current?.getBoundingClientRect() ?? null); setOpen(true); };
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      <button ref={triggerRef} type="button" onClick={() => (open ? setOpen(false) : openMenu())}
        style={{ ...formInput, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, cursor: "pointer", textAlign: "left" }}>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: selected.length ? "#1d2939" : "#98A2B3" }}>
          {selected.length ? selected.join(", ") : placeholder}
        </span>
        <ChevronDown size={16} color="var(--muted-foreground)" style={{ flexShrink: 0 }} />
      </button>
      {open && rect && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 1000 }} />
          <div style={{
            position: "fixed", top: rect.bottom + 4, left: rect.left, width: rect.width, zIndex: 1001,
            backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius-card)",
            boxShadow: "var(--elevation-xl)", maxHeight: 280, overflowY: "auto", fontFamily: FG, padding: 4,
          }}>
            {options.map((opt) => {
              const on = selected.includes(opt);
              return (
                <button key={opt} type="button" onClick={() => toggle(opt)}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--secondary)")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
                    padding: "10px 12px", border: "none", backgroundColor: "transparent", borderRadius: "var(--radius-button)",
                    cursor: "pointer", fontFamily: FG, fontSize: 14, fontWeight: 500, color: "var(--foreground)", textAlign: "left",
                  }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{opt}</span>
                  <span style={{
                    width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                    border: `1px solid ${on ? "var(--primary)" : "var(--edge-gray-300)"}`,
                    backgroundColor: on ? "var(--primary)" : "var(--card)", color: "var(--primary-foreground)",
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                  }}>{on && <Check size={12} />}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </label>
  );
}

function FieldMulti({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: string[];
}) {
  const selected = value ? value.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const toggle = (opt: string) => {
    const next = selected.includes(opt)
      ? selected.filter((s) => s !== opt)
      : [...selected, opt];
    onChange(next.join(", "));
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {options.map((opt) => {
          const on = selected.includes(opt);
          return (
            <button key={opt} type="button" onClick={() => toggle(opt)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "8px 12px", borderRadius: 4, cursor: "pointer", fontFamily: FG,
                fontSize: 14, fontWeight: 500, lineHeight: "20px",
                border: `1px solid ${on ? "var(--foreground)" : "var(--edge-gray-300)"}`,
                backgroundColor: on ? "var(--foreground)" : "var(--card)",
                color: on ? "var(--background)" : "var(--foreground)",
              }}>
              {on && <Check size={13} />}{opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function FieldNum({ label, value, onChange, placeholder }: {
  label: string; value: number; onChange: (v: number) => void; placeholder?: string;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      <input type="number" value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        placeholder={placeholder} style={formInput} />
    </label>
  );
}
/** Free-text field that preserves string form (units, ranges). Pass `numeric`
 *  to constrain entry to digits / decimal / minus (still stored as a string,
 *  so blanks are allowed — unlike a number input that coerces blank to 0). */
function FieldText({ label, value, onChange, placeholder, numeric }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; numeric?: boolean;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      <input value={value}
        inputMode={numeric ? "decimal" : undefined}
        onChange={(e) => onChange(numeric ? e.target.value.replace(/[^0-9.\-]/g, "") : e.target.value)}
        placeholder={placeholder} style={formInput} />
    </label>
  );
}
/** System-generated read-only value (e.g. the auto ID). */
function FieldReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", fontFamily: FG }}>
      <span style={formLabel}>{label}</span>
      <div style={{
        ...formInput, display: "flex", alignItems: "center",
        backgroundColor: "var(--secondary)", color: "var(--muted-foreground)",
        fontFamily: "'JetBrains Mono', monospace", fontSize: 13,
      }}>{value || "— auto —"}</div>
    </label>
  );
}

function CatCard({
  accent, id, title, subtitle, chip, rows, footer, onOpen,
}: {
  accent: string; id: string; title: string; subtitle?: string;
  chip?: string;
  rows: Array<{ k: string; v: string }>;
  footer?: string;
  onOpen?: () => void;
}) {
  return (
    <div onClick={onOpen}
      onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.10)")}
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)")}
      style={{
        backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        borderTop: `2px solid ${accent}`,
        borderRadius: "var(--radius-card)",
        padding: "12px 16px",
        fontFamily: FG,
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        display: "flex", flexDirection: "column", gap: 8,
        cursor: onOpen ? "pointer" : "default",
        transition: "box-shadow 0.15s ease",
      }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          padding: "4px 8px", borderRadius: "var(--radius-tag)",
          backgroundColor: "var(--secondary)",
          fontSize: 12, fontWeight: 700, color: "var(--muted-foreground)",
          letterSpacing: 0.4, textTransform: "uppercase",
        }}>{id}</span>
        {chip && (
          <span style={{
            padding: "4px 8px", borderRadius: "var(--radius-tag)",
            backgroundColor: `${accent}10`,
            color: accent,
            fontSize: 12, fontWeight: 700,
            border: `1px solid ${accent}30`,
            marginLeft: "auto",
          }}>{chip}</span>
        )}
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{title}</div>
        {subtitle && (
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4 }}>{subtitle}</div>
        )}
      </div>
      <div style={{ paddingTop: 8, borderTop: "1px solid var(--border)" }}>
        {rows.map((row) => (
          <div key={row.k} style={{
            display: "flex", justifyContent: "space-between",
            padding: "4px 0", fontSize: 12, gap: 12,
          }}>
            <span style={{ color: "var(--muted-foreground)", flexShrink: 0 }}>{row.k}</span>
            <span style={{ fontWeight: 600, textAlign: "right",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              minWidth: 0,
            }}>{row.v}</span>
          </div>
        ))}
      </div>
      {footer && (
        <div style={{
          paddingTop: 8, borderTop: "1px solid var(--border)",
          fontSize: 12, color: "var(--muted-foreground)",
        }}>{footer}</div>
      )}
    </div>
  );
}

/** Short record id — 2–3 letter prefix + 3 base36 chars (5–6 chars, alphanumeric). */
function shortId(prefix: string): string {
  return `${prefix}${Date.now().toString(36).slice(-3).toUpperCase()}`;
}

/* ─── blank record templates ─── */
function blankUas(): UasRecord {
  const id = shortId("DD");
  return {
    id, assetId: id, name: "", manufacturer: "", country: "India",
    assetClass: "", deployment: "",
    weightG: 0, lengthMm: 0, wingspanMm: 0, breadthMm: 0, heightMm: 0,
    payload: "", material: "", propulsion: "",
    maxSpeedMs: 0, cruiseSpeedMs: 0, enduranceMin: 0,
    rangeM: 0, altitudeM: 0, powerSource: "",
    sensors: "", link: "", navigation: "",
    method: "DRONE_INTERCEPT",
  };
}
function blankCuas(): CuasRecord {
  const id = shortId("CU");
  return {
    id, assetTypeId: id, name: "", manufacturer: "", country: "India",
    assetClass: "", deployment: "",
    weightKg: "", dimensionsMm: "", lengthMm: "", breadthMm: "", heightMm: "",
    material: "",
    endurance: "", rangeM: 0,
    powerSource: "", powerOutputW: "",
    sensors: "", c2Link: "",
    frequencyRange: "", emVisualisation: "",
    wave: "", geometry: "",
    distribution: "", behavior: "",
    coverageAz: "", coverageEl: "",
    method: "", quantity: 0,
  };
}
