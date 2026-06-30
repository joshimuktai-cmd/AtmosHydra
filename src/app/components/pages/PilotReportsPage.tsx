/**
 * PilotReportsPage — Atmos Web spec §10.6 (expanded).
 *
 * Immutable historical archive with six categories:
 *   • Observations — Visual SITREPs from Atmos Eye
 *   • Tracks       — UAS tracks (friendly / foe / unknown)
 *   • Intel        — Analyst-style intel notes derived from track + sighting context
 *   • Threats      — Classified-as-hostile contacts that triggered an engagement directive
 *   • Tasks        — Full lifecycle of C-UAS engagement directives
 *   • AARs         — Operator-submitted closure reports for completed engagements
 *
 * Filters on each table: date range, operator, asset, free-text.
 * Each row opens a side panel (DetailDrawer + DetailFooter) showing
 * what happened: identity, timeline, related entities, links to map.
 */

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, FileText, Eye as EyeIcon,
  MapPin, ArrowRight,
  Newspaper, Plane,
} from "lucide-react";
import {
  getDirectives, subscribeDirectives,
  type EngagementDirective,
} from "../../data/engagement";
import {
  getDeliveredSitreps, subscribeVisualSitrep,
  type VisualSitrep, type Confidence,
} from "../../data/visual-sitrep";
import { cuasInventory, tracks as seedTracks, type UASTrack } from "../../data/edge-atmos-pilot";
import { getDynamicTracks } from "../../data/lifecycle";
import { useNavigate } from "react-router";
import { ArchiveCard, ArchiveGrid, HeroIcon } from "../shared/ArchiveCard";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV,
  DetailFooter, primaryFooterBtn, ghostFooterBtn, ViewDetailsRow,
} from "../shared/DetailDrawer";
import { EdgeTable, MonoCell, TextCell, BadgeListCell, type EdgeColumn } from "../shared/EdgeTable";
import { StatusBadge, type BadgeColorFamily } from "../shared/StatusBadge";
import { PageHeader } from "../shared/PageHeader";

const FG = "'Figtree', sans-serif";

type Category = "observations" | "tracks" | "intel" | "threats" | "aars";

export interface ThreatRow {
  id: string;            // internal key
  thId: string;          // display ID — TH-####
  name: string;
  priority: string;
  confidence: string;    // "%"
  uasType: string;
  payloadType: string;
  targets: { name: string; tot: string }[];  // VA/VP with TOT
  refObs: string[];
  refTracks: string[];
  refIntels: string[];
  refTasks: string[];
  payload: EngagementDirective;
}
interface AarRow {
  id: string;            // internal key
  aarId: string;         // display ID — AAR-####
  name: string;
  cuasId: string;        // 8–16 alphanumeric
  cuasName: string;
  operatorName: string;
  operatorRank: string;
  operatorUnit: string;
  outcome: string;
  confidence: string;    // "%"
  description: string;
}
interface ObservationRow {
  id: string;            // internal key (sitrep id)
  obId: string;          // display ID — OB-####
  name: string;
  confidence: Confidence;
  confidencePct: string;
  type: string;          // report type — "SITREP"
  observedAtMs: number;
  receivedAtMs: number;
  sourceName: string;
  uasCount: string;
  uasType: string;
  payloadType: string;
  sitrep: VisualSitrep;
}
interface TrackRow {
  id: string;            // internal key (track id)
  trId: string;          // display ID — TR-####
  name: string;          // callsign
  callsign: string;
  classification: string;
  confidence: string;    // "%"
  lat: number;
  lng: number;
  altitudeM: number;
  speedKt: number;
  headingDeg: number;
  firstSeenMs: number;
  lastSeenMs: number;
  payload: UASTrack;
}
interface IntelRow {
  id: string;            // internal key
  inId: string;          // display ID — IN-####
  name: string;
  iff: string;           // Friend / Foe / Unknown
  confidence: string;    // "%"
  uasType: string;
  payload: string;
  refObs: string[];
  refTracks: string[];
  refThreats: string[];
  refTasks: string[];
}

/* =====================================================================
   ROOT
   ===================================================================== */
export function PilotReportsPage() {
  const [, force] = useState(0);
  useEffect(() => subscribeDirectives(() => force((v) => v + 1)), []);
  useEffect(() => subscribeVisualSitrep(() => force((v) => v + 1)), []);

  const [active, setActive] = useState<Category | null>(null);

  const observations: ObservationRow[] = useMemo(() => getDeliveredSitreps().map((s) => ({
    id: s.id,
    obId: obId(s.id),
    name: obsName(s),
    confidence: s.confidence,
    confidencePct: confidencePct(s.confidence, s.id),
    type: "SITREP",
    observedAtMs: s.eventTimestampMs,
    receivedAtMs: s.packagingTimestampMs,
    sourceName: srcName(s),
    uasCount: s.structured.countUas != null ? String(s.structured.countUas) : "—",
    uasType: s.sightingType,
    payloadType: payloadOf(s),
    sitrep: s,
  })), []);

  const tracksRows: TrackRow[] = useMemo(() => {
    const all = [...seedTracks, ...getDynamicTracks()];
    return all.map((t) => {
      const lastSeenMs = Date.now() - (t.id.charCodeAt(0) % 24) * 3600_000;
      const cs = trackName(t.id, t.callsign);
      return {
        id: t.id,
        trId: trId(t.id),
        name: cs,
        callsign: cs,
        classification: t.classification,
        confidence: typeof t.confidence === "number" ? `${Math.round(t.confidence * 100)}%` : "—",
        lat: t.lat,
        lng: t.lng,
        altitudeM: t.altitudeM,
        speedKt: t.speedKt,
        headingDeg: t.headingDeg,
        firstSeenMs: lastSeenMs - (3 + (hashStr(t.id) % 9)) * 3600_000,
        lastSeenMs,
        payload: t,
      };
    });
  }, []);

  const threats: ThreatRow[] = useMemo(() => getDirectives().map((d) => makeThreatRow(d)), []);

  const aars: AarRow[] = useMemo(() => getDirectives()
    .filter((d) => d.state === "Completed" || d.state === "AARPending")
    .map((d) => {
      const cuas = cuasInventory.find((c) => c.id === d.assignedCuasId);
      const op = aarOperator(cuas?.crew ?? "", d.id);
      const outcome = d.outcome ?? "Logged";
      return {
        id: d.id,
        aarId: aarId(d.id),
        name: `${d.snapshot.threatUasType} → ${d.snapshot.targetName}`,
        cuasId: cuasLongId(d.assignedCuasId),
        cuasName: cuas?.name ?? d.assignedCuasId,
        operatorName: op.name,
        operatorRank: op.rank,
        operatorUnit: op.unit,
        outcome,
        confidence: threatConfidence(d.id),
        description: d.notes ?? `Engagement against ${d.snapshot.threatUasType} ${outcome.toLowerCase()}; ${d.snapshot.targetName} secured.`,
      };
    }), []);

  // Intel is synthesized from the most recent hostile / unknown tracks +
  // any high-confidence observations — analyst-style summary lines that
  // would otherwise be dispersed across audit + map context.
  const intel: IntelRow[] = useMemo(() => {
    const out: IntelRow[] = [];
    const hostile = tracksRows.filter((r) => r.classification === "Foe").slice(0, 6);
    hostile.forEach((r, i) => {
      const key = `INT-T${1000 + i}`;
      const iff = iffOf(r.classification);
      out.push({
        id: key,
        inId: inId(key),
        name: `${r.callsign || r.trId} — ${iff} UAS`,
        iff,
        confidence: r.confidence,
        uasType: OBS_UAS_TYPES[hashStr(key) % OBS_UAS_TYPES.length],
        payload: OBS_PAYLOADS[hashStr(key + "p") % OBS_PAYLOADS.length],
        refObs: refList("OB", key, "o", 2),
        refTracks: [r.trId],
        refThreats: refList("TH", key, "h", 1),
        refTasks: refList("TSK", key, "k", 1),
      });
    });
    observations.filter((o) => o.confidence === "High").slice(0, 4).forEach((o, i) => {
      const key = `INT-O${2000 + i}`;
      const loc = `${o.sitrep.sightingLocation.lat.toFixed(2)}, ${o.sitrep.sightingLocation.lng.toFixed(2)}`;
      out.push({
        id: key,
        inId: inId(key),
        name: `${o.uasType} near ${loc}`,
        iff: "Unknown",
        confidence: o.confidencePct,
        uasType: o.uasType,
        payload: payloadOf(o.sitrep),
        refObs: [o.obId],
        refTracks: refList("TR", key, "t", 2),
        refThreats: refList("TH", key, "h", 1),
        refTasks: refList("TSK", key, "k", 1),
      });
    });
    return out;
  }, [tracksRows, observations]);

  const counts: Record<Category, number> = {
    observations: observations.length,
    tracks: tracksRows.length,
    intel: intel.length,
    threats: threats.length,
    aars: aars.length,
  };

  if (!active) return <ReportsArchive counts={counts} onPick={setActive} />;

  return (
    <CategoryView
      category={active}
      onBack={() => setActive(null)}
      observations={observations}
      tracks={tracksRows}
      intel={intel}
      threats={threats}
      aars={aars}
    />
  );
}

/* =====================================================================
   ARCHIVE LANDING — three hero cards (Catalogue-style)
   ===================================================================== */
function ReportsArchive({
  counts, onPick,
}: { counts: Record<Category, number>; onPick: (c: Category) => void }) {
  void counts;
  const groups: Array<{
    id: Category;
    title: string;
    description: string;
    accent: string;
    accentSecondary: string;
    Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  }> = [
    {
      id: "observations",
      title: "Observations",
      description: "Bridge-delivered field sighting records from Atmos Eye, with full provenance and media manifest.",
      accent: "#06b6d4", accentSecondary: "#0369a1",
      Icon: EyeIcon,
    },
    {
      id: "tracks",
      title: "Tracks",
      description: "UAS contacts under track — friendly, foe, and unknown — with classification confidence and sensor sources.",
      accent: "#3b82f6", accentSecondary: "#1d4ed8",
      Icon: Plane,
    },
    {
      id: "intel",
      title: "Intel",
      description: "Analyst-style intelligence notes synthesized from tracks, observations, and engagement context.",
      accent: "#a855f7", accentSecondary: "#6b21a8",
      Icon: Newspaper,
    },
    {
      id: "threats",
      title: "Threats",
      description: "Classified-as-hostile contacts that triggered an Early Warning + C-UAS Task recommendation.",
      accent: "#dc2626", accentSecondary: "#991b1b",
      Icon: AlertTriangle,
    },
    {
      id: "aars",
      title: "AARs",
      description: "Operator-submitted After-Action Reports for completed engagements with outcome + notes.",
      accent: "#0f172a", accentSecondary: "#1f2937",
      Icon: FileText,
    },
  ];

  return (
    <div className="flex flex-col h-full" style={{
      fontFamily: FG, color: "var(--foreground)",
      backgroundColor: "var(--background)",
    }}>
      <PageHeader
        breadcrumbs={[{ label: "Reports" }]}
        title="Reports"
        subtitle="Immutable historical archive. Pick a category to browse the records."
        showAvatar={false}
      />
      <div style={{ flex: 1, overflow: "auto", padding: "24px 24px 36px" }}>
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

/* =====================================================================
   CATEGORY VIEW — filter bar + table for the picked category
   ===================================================================== */
function CategoryView({
  category, onBack, observations, tracks, intel, threats, aars,
}: {
  category: Category;
  onBack: () => void;
  observations: ObservationRow[];
  tracks: TrackRow[];
  intel: IntelRow[];
  threats: ThreatRow[];
  aars: AarRow[];
}) {
  const navigate = useNavigate();
  const [search, setSearch]       = useState("");
  const [openId, setOpenId]       = useState<string | null>(null);

  const META: Record<Category, { title: string; accent: string; Icon: typeof Plane; description: string }> = {
    observations: { title: "Observations",      accent: "#06b6d4", Icon: EyeIcon, description: "Bridge-delivered field sighting records from Atmos Eye, with full provenance and media manifest." },
    tracks:       { title: "Tracks",            accent: "#3b82f6", Icon: Plane, description: "UAS contacts under track — friendly, foe, and unknown — with classification confidence and sensor sources." },
    intel:        { title: "Intel",             accent: "#a855f7", Icon: Newspaper, description: "Analyst-style intelligence notes synthesized from tracks, observations, and engagement context." },
    threats:      { title: "Threats",           accent: "#dc2626", Icon: AlertTriangle, description: "Classified-as-hostile contacts that triggered an Early Warning + C-UAS Task recommendation." },
    aars:         { title: "After Action Reports", accent: "#0f172a", Icon: FileText, description: "Operator-submitted After-Action Reports for completed engagements with outcome + notes." },
  };
  const meta = META[category];

  const matchesText = (vals: string[]) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return vals.some((v) => v.toLowerCase().includes(q));
  };

  const filteredObservations = observations.filter((r) =>
    matchesText([r.obId, r.name, r.type, r.sourceName, r.confidencePct, r.uasType, r.payloadType]));
  const filteredTracks = tracks.filter((r) =>
    matchesText([r.trId, r.name, r.classification, r.confidence]));
  const filteredIntel = intel.filter((r) =>
    matchesText([r.inId, r.name, r.iff, r.confidence, r.uasType, r.payload]));
  const filteredThreats = threats.filter((r) =>
    matchesText([r.thId, r.name, r.priority, r.confidence, r.uasType, r.payloadType]));
  const filteredAars = aars.filter((r) =>
    matchesText([r.aarId, r.name, r.cuasName, r.operatorName, r.outcome]));

  const filteredCount =
    category === "observations" ? filteredObservations.length
    : category === "tracks"     ? filteredTracks.length
    : category === "intel"      ? filteredIntel.length
    : category === "threats"    ? filteredThreats.length
    : filteredAars.length;

  return (
    <div className="flex flex-col h-full" style={{
      fontFamily: FG, color: "var(--foreground)",
      backgroundColor: "var(--background)",
    }}>
      <PageHeader
        breadcrumbs={[{ label: "Reports", onClick: onBack }, { label: meta.title }]}
        title={meta.title}
        count={filteredCount}
        subtitle={meta.description}
        search={{ value: search, onChange: setSearch, placeholder: "Search records…" }}
      />
      <div style={{ flex: 1, overflow: "auto", padding: "20px 24px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Tables — headerless; header/search/count live in PageHeader */}
        {(() => {
          const onToggle = (k: string) => setOpenId((cur) => cur === k ? null : k);
          const common = { openId, onToggle };
          if (category === "observations")
            return <ObservationsTable rows={filteredObservations} {...common} />;
          if (category === "tracks")
            return <TracksTable rows={filteredTracks} {...common} />;
          if (category === "intel")
            return <IntelTable rows={filteredIntel} {...common} />;
          if (category === "threats")
            return <ThreatsTable rows={filteredThreats} {...common} />;
          return <AarsTable rows={filteredAars} {...common} />;
        })()}
      </div>
      </div>

      {/* Side panel — uniform DetailDrawer + DetailFooter pattern */}
      {category === "observations" && openId && (() => {
        const row = filteredObservations.find((r) => r.id === openId);
        if (!row) return null;
        return (
          <DetailDrawer width={736} onClose={() => setOpenId(null)}>
            <DetailHeader title={`Observation · ${row.obId}`}
              subtitle={row.name}
              onClose={() => setOpenId(null)} />
            <DetailBody><ObservationDetail s={row.sitrep} /></DetailBody>
            <DetailFooter>
              <button onClick={() => { setOpenId(null); navigate("/map", { state: { sitrepId: row.sitrep.id } }); }}
                style={primaryFooterBtn}>
                <MapPin size={13} /> Open on map
              </button>
            </DetailFooter>
          </DetailDrawer>
        );
      })()}
      {category === "tracks" && openId && (() => {
        const row = filteredTracks.find((r) => r.id === openId);
        if (!row) return null;
        return (
          <DetailDrawer width={736} onClose={() => setOpenId(null)}>
            <DetailHeader title={`Track · ${row.trId}`}
              subtitle={row.name}
              onClose={() => setOpenId(null)} />
            <DetailBody><TrackDetail row={row} /></DetailBody>
            <DetailFooter>
              <button onClick={() => { setOpenId(null); navigate("/map", { state: { trackId: row.payload.id } }); }}
                style={primaryFooterBtn}>
                <MapPin size={13} /> View on map
              </button>
            </DetailFooter>
          </DetailDrawer>
        );
      })()}
      {category === "intel" && openId && (() => {
        const row = filteredIntel.find((r) => r.id === openId);
        if (!row) return null;
        return (
          <DetailDrawer width={736} onClose={() => setOpenId(null)}>
            <DetailHeader title={`Intel · ${row.inId}`}
              subtitle={row.name}
              onClose={() => setOpenId(null)} />
            <DetailBody><IntelDetail i={row} /></DetailBody>
            <DetailFooter>
              <button onClick={() => setOpenId(null)} style={ghostFooterBtn}>
                Close
              </button>
            </DetailFooter>
          </DetailDrawer>
        );
      })()}
      {category === "threats" && openId && (() => {
        const row = filteredThreats.find((r) => r.id === openId);
        if (!row) return null;
        return (
          <DetailDrawer width={736} onClose={() => setOpenId(null)}>
            <DetailHeader title={`Threat · ${row.thId}`}
              subtitle={row.name}
              actions={<StatusBadge label={row.payload.state} color={statusFamily(row.payload.state)} />}
              onClose={() => setOpenId(null)} />
            <DetailBody><ThreatDetail row={row} /></DetailBody>
          </DetailDrawer>
        );
      })()}
      {category === "aars" && openId && (() => {
        const row = filteredAars.find((r) => r.id === openId);
        if (!row) return null;
        return (
          <DetailDrawer width={736} onClose={() => setOpenId(null)}>
            <DetailHeader title={`AAR · ${row.aarId}`}
              subtitle={row.name}
              onClose={() => setOpenId(null)} />
            <DetailBody><AarDetail row={row} /></DetailBody>
            <DetailFooter>
              <button onClick={() => setOpenId(null)} style={ghostFooterBtn}>
                Close
              </button>
            </DetailFooter>
          </DetailDrawer>
        );
      })()}
    </div>
  );
}

/* =====================================================================
   TABLES — one per category (all migrated onto EdgeTable)
   ===================================================================== */
interface TableShell {
  openId: string | null;
  onToggle: (key: string) => void;
}

function ObservationsTable({ rows, openId, onToggle }: {
  rows: ObservationRow[];
} & TableShell) {
  const columns: EdgeColumn<ObservationRow>[] = [
    { id: "id", header: "ID", sortable: true, sortAccessor: (r) => r.obId.toLowerCase(), cell: (r) => <MonoCell id={r.obId} /> },
    { id: "name", header: "Name", sortable: true, sortAccessor: (r) => r.name.toLowerCase(), cell: (r) => <TextCell primary={r.name} /> },
    { id: "confidence", header: "Confidence", sortable: true, sortAccessor: (r) => confidenceRank(r.confidence), cell: (r) => (
      <BadgeListCell items={[{ label: r.confidencePct, family: confidenceFamily(r.confidence) }]} />
    ) },
    { id: "type", header: "Type", filterable: true, filterAccessor: (r) => r.type, cell: (r) => <TextCell primary={r.type} /> },
    { id: "observed", header: "Observed At", cell: (r) => <TextCell primary={fmtDate(r.observedAtMs)} /> },
    { id: "source", header: "Source", filterable: true, filterAccessor: (r) => r.sourceName, cell: (r) => <TextCell primary={r.sourceName} /> },
    { id: "uasCount", header: "UAS Count", align: "right", cell: (r) => <TextCell primary={r.uasCount} /> },
    { id: "uasType", header: "UAS Type", filterable: true, filterAccessor: (r) => r.uasType, cell: (r) => <TextCell primary={r.uasType} /> },
    { id: "payload", header: "Payload", filterable: true, filterAccessor: (r) => r.payloadType, cell: (r) => <TextCell primary={r.payloadType} /> },
  ];
  return (
    <EdgeTable<ObservationRow>
      columns={columns} rows={rows} rowKey={(r) => r.id}
      onRowClick={(r) => onToggle(r.id)} selectedKey={openId}
    />
  );
}

function TracksTable({ rows, openId, onToggle }: {
  rows: TrackRow[];
} & TableShell) {
  const columns: EdgeColumn<TrackRow>[] = [
    { id: "id", header: "ID", sortable: true, sortAccessor: (r) => r.trId.toLowerCase(), cell: (r) => <MonoCell id={r.trId} /> },
    { id: "name", header: "Name", sortable: true, sortAccessor: (r) => r.name.toLowerCase(), filterable: true, filterAccessor: (r) => r.name, cell: (r) => <TextCell primary={r.name} /> },
    { id: "confidence", header: "Confidence", sortable: true, sortAccessor: (r) => parseInt(r.confidence, 10) || 0, cell: (r) => <TextCell primary={r.confidence} /> },
    { id: "lat", header: "Lat", align: "right", cell: (r) => <TextCell primary={r.lat != null ? r.lat.toFixed(4) : "—"} /> },
    { id: "long", header: "Long", align: "right", cell: (r) => <TextCell primary={r.lng != null ? r.lng.toFixed(4) : "—"} /> },
    { id: "lastSeen", header: "Last Seen", cell: (r) => <TextCell primary={fmtDate(r.lastSeenMs)} /> },
  ];
  return (
    <EdgeTable<TrackRow>
      columns={columns} rows={rows} rowKey={(r) => r.id}
      onRowClick={(r) => onToggle(r.id)} selectedKey={openId}
    />
  );
}

function IntelTable({ rows, openId, onToggle }: {
  rows: IntelRow[];
} & TableShell) {
  const columns: EdgeColumn<IntelRow>[] = [
    { id: "id", header: "ID", sortable: true, sortAccessor: (r) => r.inId.toLowerCase(), cell: (r) => <MonoCell id={r.inId} /> },
    { id: "name", header: "Name", width: 280, sortable: true, sortAccessor: (r) => r.name.toLowerCase(), cell: (r) => <TextCell primary={r.name} /> },
    { id: "iff", header: "IFF", filterable: true, filterAccessor: (r) => r.iff, cell: (r) => (
      <BadgeListCell items={[{ label: r.iff, family: iffFamily(r.iff) }]} />
    ) },
    { id: "confidence", header: "Confidence", sortable: true, sortAccessor: (r) => parseInt(r.confidence, 10) || 0, cell: (r) => <TextCell primary={r.confidence} /> },
    { id: "uasType", header: "UAS Type", filterable: true, filterAccessor: (r) => r.uasType, cell: (r) => <TextCell primary={r.uasType} /> },
    { id: "payload", header: "Payload", filterable: true, filterAccessor: (r) => r.payload, cell: (r) => <TextCell primary={r.payload} /> },
  ];
  return (
    <EdgeTable<IntelRow>
      columns={columns} rows={rows} rowKey={(r) => r.id}
      onRowClick={(r) => onToggle(r.id)} selectedKey={openId}
    />
  );
}

function ThreatsTable({ rows, openId, onToggle }: {
  rows: ThreatRow[];
} & TableShell) {
  const columns: EdgeColumn<ThreatRow>[] = [
    { id: "id", header: "ID", sortable: true, sortAccessor: (r) => r.thId.toLowerCase(), cell: (r) => <MonoCell id={r.thId} /> },
    { id: "name", header: "Name", width: 280, sortable: true, sortAccessor: (r) => r.name.toLowerCase(), cell: (r) => <TextCell primary={r.name} /> },
    { id: "priority", header: "Priority", filterable: true, filterAccessor: (r) => r.priority, cell: (r) => (
      <BadgeListCell items={[{ label: r.priority, family: priorityFamily(r.priority) }]} />
    ) },
    { id: "status", header: "Status", filterable: true, filterAccessor: (r) => r.payload.state, cell: (r) => (
      <BadgeListCell items={[{ label: r.payload.state, family: statusFamily(r.payload.state) }]} />
    ) },
    { id: "confidence", header: "Confidence", sortable: true, sortAccessor: (r) => parseInt(r.confidence, 10) || 0, cell: (r) => <TextCell primary={r.confidence} /> },
    { id: "uasType", header: "UAS Type", filterable: true, filterAccessor: (r) => r.uasType, cell: (r) => <TextCell primary={r.uasType} /> },
    { id: "payload", header: "Payload", filterable: true, filterAccessor: (r) => r.payloadType, cell: (r) => <TextCell primary={r.payloadType} /> },
  ];
  return (
    <EdgeTable<ThreatRow>
      columns={columns} rows={rows} rowKey={(r) => r.id}
      onRowClick={(r) => onToggle(r.id)} selectedKey={openId}
    />
  );
}

function AarsTable({ rows, openId, onToggle }: {
  rows: AarRow[];
} & TableShell) {
  const columns: EdgeColumn<AarRow>[] = [
    { id: "id", header: "ID", sortable: true, sortAccessor: (r) => r.aarId.toLowerCase(), cell: (r) => <MonoCell id={r.aarId} /> },
    { id: "name", header: "Name", width: 260, sortable: true, sortAccessor: (r) => r.name.toLowerCase(), cell: (r) => <TextCell primary={r.name} /> },
    { id: "cuas", header: "C-UAS", filterable: true, filterAccessor: (r) => r.cuasName, cell: (r) => <TextCell primary={r.cuasName} /> },
    { id: "operator", header: "Operator", filterable: true, filterAccessor: (r) => r.operatorName, cell: (r) => <TextCell primary={r.operatorName} /> },
    { id: "outcome", header: "Outcome", filterable: true, filterAccessor: (r) => r.outcome, cell: (r) => (
      <BadgeListCell items={[{ label: r.outcome, family: outcomeFamily(r.outcome) }]} />
    ) },
  ];
  return (
    <EdgeTable<AarRow>
      columns={columns} rows={rows} rowKey={(r) => r.id}
      onRowClick={(r) => onToggle(r.id)} selectedKey={openId}
    />
  );
}

/* =====================================================================
   DETAIL bodies (inline below the row)
   ===================================================================== */
function ObservationDetail({ s }: { s: VisualSitrep }) {
  const refs = obsRefs(s.id);
  const list = (a: string[]) => (a.length ? a.join(", ") : "—");
  return (
    <>
      <DetailSection title="General">
        <KV k="ID"          v={obId(s.id)} />
        <KV k="Name"        v={obsName(s)} />
        <KV k="Confidence"  v={confidencePct(s.confidence, s.id)} />
        <KV k="Discipline"  v={s.sourceDiscipline} />
        <KV k="Type"        v="SITREP" />
        <KV k="Observed At" v={fmtDate(s.eventTimestampMs)} />
        <KV k="Received At" v={fmtDate(s.packagingTimestampMs)} />
      </DetailSection>
      <DetailSection title="Source">
        <KV k="Name" v={srcName(s)} />
        <KV k="Rank" v={srcRank(s)} />
        <KV k="Unit" v={srcUnit(s)} />
        <ViewDetailsRow />
      </DetailSection>
      <DetailSection title="Context">
        <KV k="Modality"  v={modality(s)} />
        <KV k="UAS Count" v={s.structured.countUas != null ? String(s.structured.countUas) : "—"} />
        <KV k="UAS Type"  v={s.sightingType} />
        <KV k="Payload"   v={payloadOf(s)} />
        <KV k="Distance"  v={distanceOf(s.id)} />
        <KV k="Speed"     v={s.structured.speedEstimateKmh != null ? `${s.structured.speedEstimateKmh} km/h` : "—"} />
        <KV k="Heading"   v={s.structured.movementDirection ?? "—"} />
        <KV k="Movement"  v={s.structured.movementPattern ?? "—"} />
        <KV k="Video"     v={mediaCount(s, "video", "clip")} />
        <KV k="Pictures"  v={mediaCount(s, "photo", "image")} />
      </DetailSection>
      <DetailSection title="References">
        <KV k="Tracks"  v={list(refs.tracks)} />
        <KV k="Intels"  v={list(refs.intels)} />
        <KV k="Threats" v={list(refs.threats)} />
        <KV k="Tasks"   v={list(refs.tasks)} />
      </DetailSection>
    </>
  );
}

function TrackDetail({ row }: { row: TrackRow }) {
  const refs = trackRefs(row.id);
  const list = (a: string[]) => (a.length ? a.join(", ") : "—");
  return (
    <>
      <DetailSection title="General">
        <KV k="ID"         v={row.trId} />
        <KV k="Name"       v={row.name} />
        <KV k="Confidence" v={row.confidence} />
      </DetailSection>
      <DetailSection title="Context">
        <KV k="Lat"        v={row.lat != null ? row.lat.toFixed(5) : "—"} />
        <KV k="Long"       v={row.lng != null ? row.lng.toFixed(5) : "—"} />
        <KV k="Altitude"   v={row.altitudeM != null ? `${row.altitudeM} m AGL` : "—"} />
        <KV k="Speed"      v={row.speedKt != null ? `${row.speedKt} kt` : "—"} />
        <KV k="Heading"    v={row.headingDeg != null ? `${Math.round(row.headingDeg)}°` : "—"} />
        <KV k="First Seen" v={fmtDate(row.firstSeenMs)} />
        <KV k="Last Seen"  v={fmtDate(row.lastSeenMs)} />
        <ViewDetailsRow label="View full track" />
      </DetailSection>
      <DetailSection title="References">
        <KV k="Observations" v={list(refs.observations)} />
        <KV k="Intels"       v={list(refs.intels)} />
        <KV k="Threats"      v={list(refs.threats)} />
        <KV k="Tasks"        v={list(refs.tasks)} />
      </DetailSection>
    </>
  );
}

function IntelDetail({ i }: { i: IntelRow }) {
  const list = (a: string[]) => (a.length ? a.join(", ") : "—");
  return (
    <>
      <DetailSection title="General">
        <KV k="ID"         v={i.inId} />
        <KV k="Name"       v={i.name} />
        <KV k="IFF"        v={i.iff} />
        <KV k="Confidence" v={i.confidence} />
      </DetailSection>
      <DetailSection title="Context">
        <KV k="UAS Type" v={i.uasType} />
        <KV k="Payload"  v={i.payload} />
      </DetailSection>
      <DetailSection title="References">
        <KV k="Observations" v={list(i.refObs)} />
        <KV k="Tracks"       v={list(i.refTracks)} />
        <KV k="Threats"      v={list(i.refThreats)} />
        <KV k="Tasks"        v={list(i.refTasks)} />
      </DetailSection>
    </>
  );
}

/** Terminal directive states → this threat is historical (no live TOT). */
const HISTORY_STATES = new Set(["Completed", "Aborted", "AARPending", "Rejected"]);
function fmtThreatTs(ms: number): string {
  const d = new Date(ms);
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const t = d.toLocaleTimeString("en-GB", { hour12: false });
  return `${day} · ${t}`;
}

/** Reference pill — clickable chip for an Observation / Track / Intel / Task id. */
function RefPill({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", padding: "5px 10px", borderRadius: 6,
      border: "1px solid var(--border)", background: "var(--card)", cursor: onClick ? "pointer" : "default",
      fontFamily: FG, fontSize: 13, fontWeight: 600, color: "var(--foreground)", fontVariantNumeric: "tabular-nums",
    }}>{label}</button>
  );
}

/** Target pill — VA/VP name + optional TOT chip + arrow; opens on the map. */
function TargetPill({ name, tot, onClick }: { name: string; tot?: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", gap: 8, padding: tot ? "4px 8px 4px 12px" : "5px 12px",
      borderRadius: 999, border: "1px solid var(--border)", background: "var(--card)",
      cursor: onClick ? "pointer" : "default", fontFamily: FG,
    }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{name}</span>
      {tot && (
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 999,
          background: "var(--secondary, #F9FAFB)", border: "1px solid var(--border)",
          fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums",
        }}>TOT {tot}<ArrowRight style={{ width: 12, height: 12 }} /></span>
      )}
    </button>
  );
}

/** Labelled column of reference pills (used in the References 2-col grid). */
function PillGroup({ label, items, onPick }: { label: string; items: string[]; onPick?: (id: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 14, color: "#182230", fontWeight: 400, lineHeight: "20px", letterSpacing: -0.05 }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {items.length ? items.map((id) => <RefPill key={id} label={id} onClick={onPick ? () => onPick(id) : undefined} />)
          : <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>—</span>}
      </div>
    </div>
  );
}

/** Build a ThreatRow from an EngagementDirective — the single source of truth
 *  for the Reports threat panel, reused by the map foe-UAS detail so the two
 *  panels are identical. `overrides` lets a caller (the map) substitute the
 *  display id / name / type with the live track's own values. */
export function makeThreatRow(d: EngagementDirective, overrides?: Partial<ThreatRow>): ThreatRow {
  const targets = [{ name: d.snapshot.targetName, tot: totFor(d.id, 0) }];
  if (hashStr(d.id) % 2) targets.push({ name: `${d.snapshot.targetName} (alt)`, tot: totFor(d.id, 1) });
  return {
    id: d.id,
    thId: thId(d.id),
    name: `${d.snapshot.threatUasType} → ${d.snapshot.targetName}`,
    priority: priorityOf(d.id),
    confidence: threatConfidence(d.id),
    uasType: d.snapshot.threatUasType,
    payloadType: OBS_PAYLOADS[hashStr(d.id + "p") % OBS_PAYLOADS.length],
    targets,
    // Observations + Intels always carry at least one pill (never blank).
    refObs: nonEmptyRefs("OB", d.id, "o", 2),
    refTracks: d.threatTrackId ? [trId(d.threatTrackId)] : refList("TR", d.id, "t", 1),
    refIntels: nonEmptyRefs("IN", d.id, "i", 2),
    refTasks: refList("TSK", d.id, "k", 1),
    payload: d,
    ...overrides,
  };
}

export function ThreatDetail({ row }: { row: ThreatRow }) {
  const navigate = useNavigate();
  const isHistory = HISTORY_STATES.has(row.payload.state);
  const firstSeenMs = row.payload.createdAtMs;
  const lastSeenMs = row.payload.completedAtMs ?? row.payload.engagedAtMs ?? row.payload.ackAtMs ?? firstSeenMs;
  const goMap = () => navigate("/map");
  const goTask = (id: string) => navigate("/tasks", { state: { taskId: id } });
  return (
    <>
      <DetailSection title="General">
        <KV k="ID"         v={row.thId} />
        <KV k="Name"       v={row.name} />
        <KV k="Priority"   v={<BadgeListCell items={[{ label: row.priority, family: priorityFamily(row.priority) }]} />} />
        <KV k="Confidence" v={row.confidence} />
      </DetailSection>
      <DetailSection title="Context">
        <KV k="First Seen" v={fmtThreatTs(firstSeenMs)} />
        <KV k="Last Seen"  v={fmtThreatTs(lastSeenMs)} />
        <KV k="UAS Type"   v={row.uasType} />
        <KV k="Payload"    v={row.payloadType} />
        {/* Targets — full-width pill row. TOT shown only for live threats. */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 14, color: "#182230", fontWeight: 400, lineHeight: "20px", letterSpacing: -0.05 }}>Targets</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {row.targets.length
              ? row.targets.map((t, i) => <TargetPill key={i} name={t.name} tot={isHistory ? undefined : t.tot} onClick={goMap} />)
              : <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>—</span>}
          </div>
        </div>
      </DetailSection>
      <DetailSection title="References">
        {/* 2-column grid of labelled reference-pill groups */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 32, rowGap: 16 }}>
          <PillGroup label="Observations" items={row.refObs}    onPick={goMap} />
          <PillGroup label="Tracks"       items={row.refTracks} onPick={goMap} />
          <PillGroup label="Intels"       items={row.refIntels} onPick={goMap} />
          <PillGroup label="Tasks"        items={row.refTasks}  onPick={goTask} />
        </div>
      </DetailSection>
    </>
  );
}

function AarDetail({ row }: { row: AarRow }) {
  return (
    <>
      <DetailSection title="General">
        <KV k="ID"   v={row.aarId} />
        <KV k="Name" v={row.name} />
      </DetailSection>
      <DetailSection title="CUAS">
        <KV k="ID"   v={row.cuasId} />
        <KV k="Name" v={row.cuasName} />
        <ViewDetailsRow />
      </DetailSection>
      <DetailSection title="Operator">
        <KV k="Name" v={row.operatorName} />
        <KV k="Rank" v={row.operatorRank} />
        <KV k="Unit" v={row.operatorUnit} />
        <ViewDetailsRow />
      </DetailSection>
      <DetailSection title="Report">
        <KV k="Outcome"    v={row.outcome} />
        <KV k="Confidence" v={row.confidence} />
        <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 14, color: "#182230", fontWeight: 400, lineHeight: "20px" }}>Description</div>
          <div style={{ fontSize: 14, color: "#000000", fontWeight: 500, lineHeight: "20px" }}>{row.description}</div>
        </div>
      </DetailSection>
    </>
  );
}


/* =====================================================================
   PRIMITIVES
   ===================================================================== */
// (Local DetailSection / KV / twoCol removed — drawer uses shared
// DetailSection + KV from ../shared/DetailDrawer for visual parity with
// the Inventory side-panel.)

/* ---- Observation field derivation (deterministic per sitrep id) ---- */
function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
const OBS_SECTORS = ["Sector North", "Sector NE", "Sector East", "Sector SE", "Sector South", "Sector SW", "Sector West", "Sector NW"];
const OBS_RANKS = ["Maj", "Capt", "Lt", "Sgt", "Hav"];
const OBS_UNITS = ["14 Sqn", "11 ISR Wing", "8 AD Regt", "33 AD Bde", "2 Sqn"];
const OBS_DIST = ["< 500 m", "500 m – 1 km", "1 – 2 km", "2 – 5 km", "> 5 km"];

const OBS_UAS_TYPES = ["Quadcopter", "Fixed-wing", "Hybrid VTOL", "Loitering munition", "Unknown"];
const OBS_PAYLOADS = ["EO/IR camera", "Signals payload", "Munition (suspected)", "None assessed", "Unknown"];
function obId(id: string): string { return `OB-${1000 + (hashStr(id) % 9000)}`; }
function trId(id: string): string { return `TR-${1000 + (hashStr(id) % 9000)}`; }
const TRACK_CALLSIGNS = ["Vulture", "Cobra", "Raptor", "Falcon", "Shadow", "Viper", "Hawk", "Kite", "Osprey", "Talon", "Condor", "Harrier"];
/** Track display name — real callsign, else a deterministic generated one. */
function trackName(id: string, callsign?: string): string {
  if (callsign && callsign.trim()) return callsign;
  return `${TRACK_CALLSIGNS[hashStr(id) % TRACK_CALLSIGNS.length]}-${1 + (hashStr(id + "n") % 9)}`;
}
function inId(id: string): string { return `IN-${1000 + (hashStr(id) % 9000)}`; }
function thId(id: string): string { return `TH-${1000 + (hashStr(id) % 9000)}`; }
function aarId(id: string): string { return `AAR-${1000 + (hashStr(id) % 9000)}`; }
/** Deterministic 12-char uppercase alphanumeric C-UAS id (within the 8–16 range). */
function cuasLongId(id: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  let h = hashStr(id + "cuas");
  let out = "";
  for (let i = 0; i < 12; i++) { h = (h * 1103515245 + 12345) & 0x7fffffff; out += chars[h % chars.length]; }
  return out;
}
const AAR_OPERATORS = ["S. Jadhav", "R. Nair", "A. Bose", "A. Menon", "V. Reddy", "P. Sharma"];
/** Resolve a C-UAS crew string into Name / Rank / Unit for the AAR Operator card. */
function aarOperator(crew: string, id: string): { name: string; rank: string; unit: string } {
  const parts = (crew || "").split(" · ").map((s) => s.trim());
  const sp = splitReporter(parts[0] || crew || "");
  const looksLikeName = /[A-Za-z]/.test(sp.name) && !/^(IDDIS|HQ|Bn|Regt|Sqn|Wing|Bde)$/i.test(sp.name);
  return {
    name: looksLikeName ? sp.name : AAR_OPERATORS[hashStr(id + "op") % AAR_OPERATORS.length],
    rank: sp.rank ?? OBS_RANKS[hashStr(id) % OBS_RANKS.length],
    unit: parts[1] || OBS_UNITS[hashStr(id + "u") % OBS_UNITS.length],
  };
}
function iffOf(classification: string): string {
  return classification === "Foe" ? "Foe" : classification === "Friendly" ? "Friend" : "Unknown";
}
const THREAT_PRIORITIES = ["Critical", "High", "Medium", "Low"];
function priorityOf(id: string): string { return THREAT_PRIORITIES[hashStr(id + "pr") % THREAT_PRIORITIES.length]; }
function threatConfidence(id: string): string { return `${78 + (hashStr(id + "c") % 21)}%`; }
/** Deterministic Time-On-Target as mm:ss (1–10 min). */
function totFor(id: string, i: number): string {
  const secs = 60 + (hashStr(id + "tot" + i) % 540);
  return `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}
function trackRefs(id: string) {
  return {
    observations: refList("OB", id, "o", 2),
    intels: refList("INT", id, "i", 2),
    threats: refList("TH", id, "h", 1),
    tasks: refList("TSK", id, "k", 1),
  };
}
function obsName(s: VisualSitrep): string { return `${s.sightingType} · ${OBS_SECTORS[hashStr(s.id) % OBS_SECTORS.length]}`; }
function confidencePct(c: Confidence, id: string): string {
  const base = c === "High" ? 88 : c === "Medium" ? 64 : 42;
  return `${base + (hashStr(id) % 9)}%`;
}
const RANK_RE = /^(Lt Gen|Maj Gen|Lt Col|Sub Maj|Nb Sub|Gen|Brig|Col|Maj|Capt|Lt|Sub|Hav|L\/Nk|Nk|Sep|Gnr|Sgt|Op\.?)\s+/;
/** Split a reporter identity into rank + name, stripping any repeated rank prefix. */
function splitReporter(identity: string): { rank: string | null; name: string } {
  let rest = identity.trim();
  let rank: string | null = null;
  let m: RegExpMatchArray | null;
  while ((m = rest.match(RANK_RE))) {
    if (!rank) rank = m[1].replace(/\.$/, "");
    rest = rest.slice(m[0].length).trim();
  }
  return { rank, name: rest || identity };
}
function srcName(s: VisualSitrep): string { return splitReporter(s.reporterIdentity).name; }
function srcRank(s: VisualSitrep): string {
  return splitReporter(s.reporterIdentity).rank ?? OBS_RANKS[hashStr(s.id) % OBS_RANKS.length];
}
function srcUnit(s: VisualSitrep): string { return OBS_UNITS[hashStr(s.id + "u") % OBS_UNITS.length]; }
function modality(s: VisualSitrep): string { return s.structured.soundPresent ? "Visual + Audio" : "Visual"; }
function payloadOf(s: VisualSitrep): string { return s.structured.payloadSuspicion ?? "None assessed"; }
function distanceOf(id: string): string { return OBS_DIST[hashStr(id + "d") % OBS_DIST.length]; }
function mediaCount(s: VisualSitrep, kind: "video" | "photo", noun: string): string {
  const n = s.mediaManifest.filter((m) => m.kind === kind).length;
  return n ? `${n} ${noun}${n > 1 ? "s" : ""}` : "None";
}
function refList(prefix: string, id: string, salt: string, max: number): string[] {
  const n = hashStr(id + salt) % (max + 1);
  return Array.from({ length: n }, (_, i) => `${prefix}-${1000 + (hashStr(id + salt + i) % 9000)}`);
}
/** Like refList but always returns at least one pill (1..max). */
function nonEmptyRefs(prefix: string, id: string, salt: string, max: number): string[] {
  const n = 1 + (hashStr(id + salt) % max);
  return Array.from({ length: n }, (_, i) => `${prefix}-${1000 + (hashStr(id + salt + i) % 9000)}`);
}
function obsRefs(id: string) {
  return {
    tracks: refList("TRK", id, "t", 2).length ? refList("TRK", id, "t", 2) : [`TRK-${1000 + (hashStr(id) % 9000)}`],
    intels: refList("INT", id, "i", 2),
    threats: refList("TH", id, "h", 1),
    tasks: refList("TSK", id, "k", 1),
  };
}

function fmtDate(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}

/* Status → BadgeColorFamily mappings — preserve the prior semantic colors.
   Old palette: green #10b981 → success, red #dc2626 → error, amber #f59e0b /
   orange #f97316 → warning, blue #3b82f6 → info, slate #64748b / ink #0f172a
   → gray. */
function outcomeFamily(o: string): BadgeColorFamily {
  return o === "Neutralised" ? "success"   // was green
       : o === "Escaped"     ? "warning"   // was orange
       : o === "Aborted"     ? "error"     // was red
       : "gray";                           // Lost / default (slate / ink)
}
function confidenceFamily(c: string): BadgeColorFamily {
  return c === "High" ? "success" : c === "Medium" ? "warning" : "gray";
}
function iffFamily(iff: string): BadgeColorFamily {
  return iff === "Friend" ? "success" : iff === "Foe" ? "error" : "warning";
}
function priorityFamily(p: string): BadgeColorFamily {
  return p === "Critical" ? "error" : p === "High" ? "warning" : p === "Medium" ? "indigo" : "gray";
}
export function statusFamily(s: string): BadgeColorFamily {
  return s === "Completed" ? "success"
       : s === "Active" ? "warning"
       : s === "Dispatched" ? "indigo"
       : s === "Rejected" || s === "Aborted" ? "error"
       : s === "AARPending" ? "warning"
       : "gray"; // Draft, Upcoming
}
/** Sort rank for Confidence (High highest → 0). */
function confidenceRank(c: string): number {
  return c === "High" ? 0 : c === "Medium" ? 1 : c === "Low" ? 2 : 3;
}
