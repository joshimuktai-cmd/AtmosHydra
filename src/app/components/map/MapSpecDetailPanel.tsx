/**
 * MapSpecDetailPanel — Atmos Web spec §10.1 shared map detail side panel.
 *
 * One unified surface for all 5 spec'd object types (Threat, C-UAS, VP, VA,
 * Visual SITREP). UI matches the Sensors side panel pattern: stacked
 * DetailSection cards, no tab rail.
 */

import React, { useMemo } from "react";
import { useNavigate } from "react-router";
import {
  tracks, cuasInventory, vulnerablePoints, vulnerableAreas, sensors,
} from "../../data/edge-atmos-pilot";
import {
  getDeliveredSitreps, getBridgeTransfers,
} from "../../data/visual-sitrep";
import { getDirectives } from "../../data/engagement";
import { getDynamicTracks } from "../../data/lifecycle";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV, Note,
} from "../shared/DetailDrawer";
import { StatusBadge, type BadgeColorFamily } from "../shared/StatusBadge";
import { uasAssets } from "../../data/mock-data";

function fmtDateTime(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    + " · "
    + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/* =====================================================================
   SPEC HELPERS — mirror the Inventory detail panels so each map entity
   shows the SAME sections + fields. Where the live map data lacks a
   field we derive it deterministically (prototype dummy values).
   ===================================================================== */

/** "12 June 2026" — the spec date format used across every panel. */
function specDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
/** Stable hash → keeps derived dummy values constant across reloads. */
function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}
function poolPick<T>(pool: T[], id: string): T {
  return pool[Math.abs(hashStr(id)) % pool.length];
}

const DUMMY_UNITS    = ["14 Sqn", "11 ISR Wing", "8 AD Regt", "33 AD Bde", "2 Sqn"];
const DUMMY_OPERATORS = ["Maj S. Jadhav", "Capt R. Nair", "Lt A. Bose", "Sgt V. Rao", "Hav M. Singh", "Lt R. Sharma"];
const DUMMY_RANKS    = ["Maj", "Capt", "Lt", "Sgt", "Hav", "Lt"];
const DUMMY_SECTORS  = ["Sector 4", "Sector 5", "Sector 6", "Sector 7", "Sector 8", "Sector 9"];
const DUMMY_PLACES   = ["Pathankot", "Adampur", "Jalandhar", "Mukerian"];

/** Operator Name / Rank / Unit derived from an id (matches Inventory). */
function operatorSpec(id: string): { name: string; rank: string; unit: string } {
  const i = Math.abs(hashStr(id));
  return {
    name: DUMMY_OPERATORS[i % DUMMY_OPERATORS.length],
    rank: DUMMY_RANKS[i % DUMMY_RANKS.length],
    unit: DUMMY_UNITS[i % DUMMY_UNITS.length],
  };
}
/** Health → History string keyed off id. */
function historyFor(id: string): string {
  return `${1 + (Math.abs(hashStr(id)) % 9)} sorties · 0 incidents`;
}
/** Health → Last Inspection date keyed off id. */
function lastInspection(id: string): string {
  const T0 = Date.parse("2026-06-01T00:00:00Z");
  return specDate(T0 - ((Math.abs(hashStr(id)) % 90) + 5) * 86_400_000);
}
/** UAS catalogue model fields (Name / Class / Range / Max Speed). */
function uasModelFields(uasType: string): { name: string; cls: string; range: string; maxSpeed: string } {
  const a = uasAssets.find((x) => x.name === uasType || x.id === uasType);
  if (!a) return { name: uasType, cls: "MALE UAV", range: "350 km", maxSpeed: "55 m/s" };
  return {
    name: a.name,
    cls: a.assetClass ?? "UAV",
    range: a.rangeM != null ? `${Math.round(a.rangeM / 1000)} km` : "350 km",
    maxSpeed: a.maxSpeedMs != null ? `${a.maxSpeedMs} m/s` : "55 m/s",
  };
}

/* ── Status → StatusBadge colour families (mirror the inventory maps). ── */
function uasStatusFamily(s: string): BadgeColorFamily {
  return s === "In flight" ? "success" : s === "Idle" ? "gray" : "warning";
}
function cuasStatusFamily(s: string): BadgeColorFamily {
  return s === "Engaged" ? "success" : s === "Idle" ? "gray" : "warning";
}
function sensorStatusFamily(s: string): BadgeColorFamily {
  return s === "active" ? "success" : s === "degraded" ? "warning" : s === "inactive" ? "gray" : "error";
}
function foeStatusFamily(s: string): BadgeColorFamily {
  return s === "Confirmed" ? "error" : s === "Assessed" ? "warning" : "gray";
}
/** A KV row whose value renders as a StatusBadge pill (one badge per row). */
function StatusKV({ k = "Status", status, family }: { k?: string; status: string; family: BadgeColorFamily }) {
  return <KV k={k} v="" action={<StatusBadge label={status} color={family} />} />;
}

export type MapDetailSelection =
  | { kind: "threat"; id: string }
  | { kind: "uas"; id: string }
  | { kind: "cuas"; id: string }
  | { kind: "vp"; id: string }
  | { kind: "va"; id: string }
  | { kind: "sitrep"; id: string }
  | { kind: "sensor"; id: string };

export function MapSpecDetailPanel({
  selection, onClose,
}: { selection: MapDetailSelection | null; onClose: () => void }) {
  if (!selection) return null;
  if (selection.kind === "threat") return <ThreatPanel id={selection.id} onClose={onClose} />;
  if (selection.kind === "uas")    return <UasPanel    id={selection.id} onClose={onClose} />;
  if (selection.kind === "cuas")   return <CuasPanel   id={selection.id} onClose={onClose} />;
  if (selection.kind === "vp")     return <VpPanel     id={selection.id} onClose={onClose} />;
  if (selection.kind === "va")     return <VaPanel     id={selection.id} onClose={onClose} />;
  if (selection.kind === "sitrep") return <SitrepPanel id={selection.id} onClose={onClose} />;
  if (selection.kind === "sensor") return <SensorPanel id={selection.id} onClose={onClose} />;
  return null;
}

/* =====================================================================
   SENSOR — spec §10.1 sensor click-through. Click on the map opens
   the side panel showing identity, deployment, coverage, integration.
   ===================================================================== */
function SensorPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const sensor = sensors.find((s) => s.id === id);
  if (!sensor) return <NotFound type="Sensor" onClose={onClose} />;
  const op = operatorSpec(sensor.id);
  // Derive a live status from id so it's stable but varied.
  const statuses = ["active", "active", "degraded", "offline", "inactive"] as const;
  const status = poolPick([...statuses], sensor.id);
  const protocol = sensor.kind === "RADAR" ? "Asterix CAT-48" : sensor.kind === "RF" ? "AMQP" : "RTSP";
  const dataStream = sensor.kind === "RF" ? "amqp://rf-feed" : "kafka://sensor-pipeline";
  const videoStream = sensor.kind === "EO/IR" ? "rtsp://eo-feed/stream1" : "N/A";
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={sensor.name}
        subtitle={`Sensor · ${sensor.kind} · ${sensor.id} · ${status}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={sensor.id} />
          <KV k="Name"     v={sensor.name} />
          <KV k="Location" v={poolPick(DUMMY_SECTORS, sensor.id)} />
          <KV k="Unit"     v={op.unit} />
        </DetailSection>

        <DetailSection title="Health">
          <StatusKV status={status} family={sensorStatusFamily(status)} />
          <KV k="History"         v={`${95 + (Math.abs(hashStr(sensor.id)) % 5)}% uptime · 14d`} />
          <KV k="Last Inspection" v={lastInspection(sensor.id)} />
        </DetailSection>

        <DetailSection title="Operator">
          <KV k="Name" v={op.name} />
          <KV k="Rank" v={op.rank} />
          <KV k="Unit" v={op.unit} />
        </DetailSection>

        <DetailSection title="Model">
          <KV k="Name"  v={`${sensor.name.split(" ")[0]} ${sensor.kind}`} />
          <KV k="Type"  v={sensor.kind} />
          <KV k="Range" v={`${sensor.rangeKm} km`} />
        </DetailSection>

        <DetailSection title="Data">
          <KV k="Data Protocol" v={protocol} />
          <KV k="Data Stream"   v={dataStream} />
          <KV k="Video Stream"  v={videoStream} />
        </DetailSection>

        <DetailSection title="Map">
          <KV k="Position"       v={`${sensor.lat.toFixed(4)}, ${sensor.lng.toFixed(4)}`} />
          <KV k="Coverage range" v={`${sensor.rangeKm} km`} />
          <Note>Coverage envelope is drawn on the map as a dashed circle.</Note>
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   THREAT — spec §10.1
   ===================================================================== */
function ThreatPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const track = tracks.find((t) => t.id === id);
  const directive = useMemo(() => getDirectives().find((d) => d.threatTrackId === id), [id]);
  if (!track) return <NotFound type="Threat" onClose={onClose} />;
  // Foe model: Tentative / Assessed / Confirmed — derive from confidence.
  const foeStatus = track.confidence >= 0.8 ? "Confirmed" : track.confidence >= 0.55 ? "Assessed" : "Tentative";
  const sourceType = poolPick(["SIGINT", "IMINT", "ELINT", "HUMINT", "OSINT"], track.id);
  const sourceRef = `INT-${2402}-${(Math.abs(hashStr(track.id)) % 90 + 10)}`;
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={`Track ${track.id}`}
        subtitle={`Threat · ${track.uasType} · ${foeStatus} · last update ${new Date(track.lastSeenMs).toLocaleTimeString()}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Identity">
          <KV k="Record ID" v={track.id} />
          <KV k="Name"      v={track.callsign ?? `Threat ${track.id}`} />
          <KV k="Type"      v="UAS" />
          <KV k="Model"     v={track.uasType} />
        </DetailSection>

        <DetailSection title="Position">
          <KV k="Lat"  v={track.lat.toFixed(5)} />
          <KV k="Long" v={track.lng.toFixed(5)} />
        </DetailSection>

        <DetailSection title="Assessment">
          <StatusKV status={foeStatus} family={foeStatusFamily(foeStatus)} />
          <KV k="Confidence"    v={`${Math.round(track.confidence * 100)}%`} />
          <KV k="Source type"   v={sourceType} />
          <KV k="Source ref"    v={sourceRef} />
          <KV k="Last assessed" v={specDate(track.lastSeenMs)} />
        </DetailSection>

        <DetailSection title="Map">
          <KV k="Position"  v={`${track.lat.toFixed(4)}, ${track.lng.toFixed(4)}`} />
          <KV k="Altitude"  v={`${track.altM} m AGL`} />
          <KV k="Speed"     v={`${track.speedKmh} km/h`} />
          <KV k="Heading"   v={`${track.headingDeg}°`} />
          <KV k="Range"     v={`${track.rangeKm} km`} />
          <KV k="Threat path" v={track.forecast ? `${track.forecast.length} pts forecast` : "—"} />
          <KV k="Trail"     v={track.trail ? `${track.trail.length} pts` : "—"} />
          <KV k="Phase"     v={track.phase} />
          <KV k="First seen" v={fmtDateTime(track.firstSeenMs)} />
          <KV k="Last update" v={fmtDateTime(track.lastSeenMs)} />
          <KV k="Engagement directive" v={directive?.id} />
          <KV k="Directive state" v={directive?.state} />
          <KV k="C-UAS" v={directive ? cuasInventory.find((c) => c.id === directive.assignedCuasId)?.name ?? directive.assignedCuasId : undefined} />
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   UAS asset — friendly UAS detail surface opened from the Assets panel
   or by clicking a friendly track on the map.
   ===================================================================== */
function UasPanel({ id, onClose }: { id: string; onClose: () => void }) {
  // Friendly tracks live in the static seed; dynamic foes from the
  // lifecycle spawner are also UASTracks but classification = Foe — we
  // look in both so any in-flight UAS resolves to a detail surface.
  const all = [...tracks, ...getDynamicTracks()];
  const track = all.find((t) => t.id === id);
  if (!track) return <NotFound type="UAS" onClose={onClose} />;
  const isFriendly = track.classification === "Friendly";
  const label = isFriendly ? "Friendly UAS" : track.classification === "Foe" ? "Hostile UAS" : "Unknown UAS";
  const model = uasModelFields(track.uasType);
  const op = operatorSpec(track.id);
  // Friendly UAS status: In flight / Idle / Under maintenance.
  const friendlyStatus = track.phase || track.speedKmh > 5 ? "In flight"
    : poolPick(["Idle", "Idle", "Under maintenance"], track.id);
  // Foe status: Tentative / Assessed / Confirmed.
  const foeStatus = track.confidence >= 0.8 ? "Confirmed" : track.confidence >= 0.55 ? "Assessed" : "Tentative";
  const sourceType = poolPick(["SIGINT", "IMINT", "ELINT", "HUMINT", "OSINT"], track.id);
  const sourceRef = `INT-${2402}-${(Math.abs(hashStr(track.id)) % 90 + 10)}`;

  const mapSection = (
    <DetailSection title="Map">
      <KV k="Position"  v={`${track.lat.toFixed(4)}, ${track.lng.toFixed(4)}`} />
      <KV k="Altitude"  v={`${track.altM} m AGL`} />
      <KV k="Speed"     v={`${track.speedKmh} km/h`} />
      <KV k="Heading"   v={`${track.headingDeg}°`} />
      <KV k="Range"     v={`${track.rangeKm} km`} />
      <KV k="Forecast"  v={track.forecast ? `${track.forecast.length} pts` : "—"} />
      <KV k="Trail"     v={track.trail ? `${track.trail.length} pts` : "—"} />
      <KV k="First seen" v={fmtDateTime(track.firstSeenMs)} />
      <KV k="Last update" v={fmtDateTime(track.lastSeenMs)} />
      <KV k="GCS telemetry" v={track.hasGcsTelemetry ? "Active" : "—"} />
      <KV k="Flight programme" v={track.matchedPlan ?? "—"} />
    </DetailSection>
  );

  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={`${track.callsign ?? track.id}`}
        subtitle={`${label} · ${track.uasType} · last update ${new Date(track.lastSeenMs).toLocaleTimeString()}`}
        onClose={onClose}
      />
      <DetailBody>
        {isFriendly ? (
          <>
            <DetailSection title="General">
              <KV k="ID"       v={track.id} />
              <KV k="Name"     v={track.callsign ?? track.id} />
              <KV k="Location" v={`${poolPick(DUMMY_PLACES, track.id)} · ${track.lat.toFixed(3)}, ${track.lng.toFixed(3)}`} />
              <KV k="Unit"     v={op.unit} />
            </DetailSection>

            <DetailSection title="Health">
              <StatusKV status={friendlyStatus} family={uasStatusFamily(friendlyStatus)} />
              <KV k="History"         v={historyFor(track.id)} />
              <KV k="Last Inspection" v={lastInspection(track.id)} />
            </DetailSection>

            <DetailSection title="Operator">
              <KV k="Name" v={op.name} />
              <KV k="Rank" v={op.rank} />
              <KV k="Unit" v={op.unit} />
            </DetailSection>

            <DetailSection title="Model">
              <KV k="Name"      v={model.name} />
              <KV k="Class"     v={model.cls} />
              <KV k="Range"     v={model.range} />
              <KV k="Max Speed" v={model.maxSpeed} />
            </DetailSection>

            {mapSection}
          </>
        ) : (
          <>
            <DetailSection title="Identity">
              <KV k="Record ID" v={track.id} />
              <KV k="Name"      v={track.callsign ?? `Threat ${track.id}`} />
              <KV k="Type"      v="UAS" />
              <KV k="Model"     v={track.uasType} />
            </DetailSection>

            <DetailSection title="Position">
              <KV k="Lat"  v={track.lat.toFixed(5)} />
              <KV k="Long" v={track.lng.toFixed(5)} />
            </DetailSection>

            <DetailSection title="Assessment">
              <StatusKV status={foeStatus} family={foeStatusFamily(foeStatus)} />
              <KV k="Confidence"    v={`${Math.round(track.confidence * 100)}%`} />
              <KV k="Source type"   v={sourceType} />
              <KV k="Source ref"    v={sourceRef} />
              <KV k="Last assessed" v={specDate(track.lastSeenMs)} />
            </DetailSection>

            {mapSection}
          </>
        )}
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   C-UAS — spec §10.1
   ===================================================================== */
function CuasPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const cuas = cuasInventory.find((c) => c.id === id);
  const directive = useMemo(() => getDirectives().find((d) =>
    d.assignedCuasId === id && (d.state === "Dispatched" || d.state === "Upcoming" || d.state === "Active")
  ), [id]);
  if (!cuas) return <NotFound type="C-UAS asset" onClose={onClose} />;
  const op = operatorSpec(cuas.id);
  // C-UAS status: Idle / Engaged / Under maintenance.
  const status = cuas.status === "Maintenance" ? "Under maintenance"
    : directive ? "Engaged" : "Idle";
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={cuas.name}
        subtitle={`C-UAS · ${cuas.id} · ${cuas.type} · ${status}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={cuas.id} />
          <KV k="Name"     v={cuas.name} />
          <KV k="Location" v={poolPick(DUMMY_SECTORS, cuas.id)} />
          <KV k="Unit"     v={op.unit} />
        </DetailSection>

        <DetailSection title="Health">
          <StatusKV status={status} family={cuasStatusFamily(status)} />
          <KV k="History"         v={`${1 + (Math.abs(hashStr(cuas.id)) % 5)} engagements · 0 faults`} />
          <KV k="Last Inspection" v={lastInspection(cuas.id)} />
        </DetailSection>

        <DetailSection title="Operator">
          <KV k="Name" v={op.name} />
          <KV k="Rank" v={op.rank} />
          <KV k="Unit" v={op.unit} />
        </DetailSection>

        <DetailSection title="Model">
          <KV k="Name"   v={cuas.name.split(" · ")[0] || "Mark-1 EW"} />
          <KV k="Class"  v={cuas.type} />
          <KV k="Range"  v={`${cuas.rangeKm} km`} />
          <KV k="Method" v={cuas.method} />
        </DetailSection>

        <DetailSection title="Map">
          <KV k="Position"         v={`${cuas.lat.toFixed(4)}, ${cuas.lng.toFixed(4)}`} />
          <KV k="Engagement range" v={`${cuas.rangeKm} km`} />
          <KV k="Beam shape (wave)" v={cuas.wave} />
          <KV k="Pointing bearing" v={`${cuas.bearingDeg}°`} />
          {cuas.bands.length > 0 && <KV k="Bands" v={cuas.bands.join(", ")} />}
          <KV k="Capacity"         v={cuas.ammoOrCapacity} />
          <KV k="Readiness"        v={cuas.readiness} />
          <KV k="Current task"     v={directive?.id} />
          <KV k="Linked threat"    v={directive?.threatTrackId} />
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   VP — spec §10.1
   ===================================================================== */
function VpPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const vp = vulnerablePoints.find((v) => v.id === id);
  const nearbyThreats = useMemo(() => {
    if (!vp) return [];
    return tracks
      .filter((t) => t.classification === "Foe")
      .map((t) => ({ t, distKm: haversineKm(t, vp) }))
      .sort((a, b) => a.distKm - b.distKm)
      .slice(0, 5);
  }, [vp]);
  if (!vp) return <NotFound type="VP" onClose={onClose} />;
  const status = nearbyThreats.length > 0 && nearbyThreats[0].distKm < 15 ? "At risk" : "Secure";
  const statusFamily: BadgeColorFamily = status === "At risk" ? "warning" : "success";
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={vp.name}
        subtitle={`Vulnerable Point · ${vp.id} · ${vp.category} · ${status}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={vp.id} />
          <KV k="Name"     v={vp.name} />
          <KV k="Alias"    v={`${vp.name.split(" ")[0]} ${poolPick(["Node", "Post", "Station", "Site"], vp.id)}`} />
          <KV k="Sector"   v={vp.defendedSector ?? poolPick(DUMMY_SECTORS, vp.id)} />
          <KV k="Category" v={vp.category} />
        </DetailSection>

        <DetailSection title="Geo">
          <KV k="Area Name" v={vp.defendedSector ?? poolPick(DUMMY_PLACES, vp.id)} />
          <KV k="Lat"       v={vp.lat.toFixed(5)} />
          <KV k="Long"      v={vp.lng.toFixed(5)} />
          <KV k="Boundary"  v="—" />
        </DetailSection>

        <DetailSection title="Operations">
          <StatusKV status={status} family={statusFamily} />
          <KV k="Occupancy"        v={poolPick(["Manned", "Unmanned", "Intermittent"], vp.id)} />
          <KV k="Operational Hours" v={poolPick(["24/7", "Day only", "Night only"], vp.id + "h")} />
          <KV k="Structure Type"   v={poolPick(["Permanent", "Hardened", "Temporary"], vp.id + "s")} />
          <KV k="Priority"         v={vp.criticality} />
        </DetailSection>

        <DetailSection title="Map">
          <KV k="Position"     v={`${vp.lat.toFixed(5)}, ${vp.lng.toFixed(5)}`} />
          <KV k="Jurisdiction" v="Pilot AOR" />
          {nearbyThreats.length === 0 ? (
            <Note>No hostile tracks currently within risk distance of this VP.</Note>
          ) : nearbyThreats.map(({ t, distKm }) => (
            <KV key={t.id} k={`${t.id} · ${t.uasType}`}
              v={`${distKm.toFixed(1)} km · ${t.speedKmh} km/h · ${Math.round(t.confidence * 100)}%`} />
          ))}
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   VA — spec §10.1
   ===================================================================== */
function VaPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const va = vulnerableAreas.find((v) => v.id === id);
  const center = useMemo(() => {
    if (!va || va.polygon.length === 0) return { lat: 0, lng: 0 };
    return {
      lat: va.polygon.reduce((s, p) => s + p.lat, 0) / va.polygon.length,
      lng: va.polygon.reduce((s, p) => s + p.lng, 0) / va.polygon.length,
    };
  }, [va]);
  const nearbyThreats = useMemo(() => {
    if (!va) return [];
    return tracks
      .filter((t) => t.classification === "Foe")
      .map((t) => ({ t, distKm: haversineKm(t, center) }))
      .sort((a, b) => a.distKm - b.distKm)
      .slice(0, 5);
  }, [va, center]);
  if (!va) return <NotFound type="VA" onClose={onClose} />;
  const status = nearbyThreats.length > 0 && nearbyThreats[0].distKm < 15 ? "At risk" : "Secure";
  const statusFamily: BadgeColorFamily = status === "At risk" ? "warning" : "success";
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={va.name}
        subtitle={`Vulnerable Area · ${va.id} · ${va.polygon.length} vertices · ${status}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="General">
          <KV k="ID"       v={va.id} />
          <KV k="Name"     v={va.name} />
          <KV k="Alias"    v={`${va.name.split(" ")[0]} ${poolPick(["Zone", "Belt", "Corridor", "Box"], va.id)}`} />
          <KV k="Sector"   v={poolPick(DUMMY_SECTORS, va.id)} />
          <KV k="Category" v={va.areaType ?? "Restricted"} />
        </DetailSection>

        <DetailSection title="Geo">
          <KV k="Area Name" v={poolPick(DUMMY_PLACES, va.id)} />
          <KV k="Lat"       v={center.lat.toFixed(5)} />
          <KV k="Long"      v={center.lng.toFixed(5)} />
          <KV k="Boundary"  v={`${va.polygon.length} vertices · centroid ${center.lat.toFixed(3)}, ${center.lng.toFixed(3)}`} />
        </DetailSection>

        <DetailSection title="Operations">
          <StatusKV status={status} family={statusFamily} />
          <KV k="Occupancy"        v={poolPick(["Manned", "Unmanned", "Intermittent"], va.id)} />
          <KV k="Operational Hours" v={poolPick(["24/7", "Day only", "On demand"], va.id + "h")} />
          <KV k="Structure Type"   v={poolPick(["Permanent", "Mobile", "Temporary"], va.id + "s")} />
          <KV k="Priority"         v={va.criticality} />
        </DetailSection>

        <DetailSection title="Map">
          <KV k="Centroid"     v={`${center.lat.toFixed(4)}, ${center.lng.toFixed(4)}`} />
          <KV k="Vertices"     v={`${va.polygon.length} points`} />
          <KV k="Jurisdiction" v="Pilot AOR" />
          {nearbyThreats.length === 0 ? (
            <Note>No hostile tracks currently within risk distance of this VA.</Note>
          ) : nearbyThreats.map(({ t, distKm }) => (
            <KV key={t.id} k={`${t.id} · ${t.uasType}`}
              v={`${distKm.toFixed(1)} km · ${t.speedKmh} km/h`} />
          ))}
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   VISUAL SITREP — spec §10.1 historical reference marker
   ===================================================================== */
function SitrepPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const navigate = useNavigate();
  const sitrep = getDeliveredSitreps().find((s) => s.id === id);
  const transfer = useMemo(() => getBridgeTransfers().find((t) => t.visualSitrep.id === id), [id]);
  if (!sitrep) return <NotFound type="Visual SITREP" onClose={onClose} />;
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={sitrep.id}
        subtitle={`Visual SITREP · ${sitrep.sightingType} · ${sitrep.reporterIdentity} · ${sitrep.confidence} confidence`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Summary">
          <KV k="SITREP ID"        v={sitrep.id} />
          <KV k="Source product"   v={sitrep.source} />
          <KV k="Reporter"         v={sitrep.reporterIdentity} />
          <KV k="Event timestamp"  v={fmtDateTime(sitrep.eventTimestampMs)} />
          <KV k="Submission ts."   v={fmtDateTime(sitrep.packagingTimestampMs)} />
          <KV k="Confidence"       v={sitrep.confidence} />
        </DetailSection>

        <DetailSection title="Sighting">
          <KV k="Location"          v={`${sitrep.sightingLocation.lat.toFixed(5)}, ${sitrep.sightingLocation.lng.toFixed(5)}`} />
          <KV k="Accuracy"          v={sitrep.sightingLocation.accuracyM != null ? `${sitrep.sightingLocation.accuracyM} m` : "—"} />
          <KV k="Sighting type"     v={sitrep.sightingType} />
          <KV k="Count"             v={sitrep.structured.countUas} />
          <KV k="Direction"         v={sitrep.structured.movementDirection} />
          <KV k="Pattern"           v={sitrep.structured.movementPattern} />
          <KV k="Altitude est."     v={sitrep.structured.altitudeEstimateM != null ? `${sitrep.structured.altitudeEstimateM} m` : "—"} />
          <KV k="Speed est."        v={sitrep.structured.speedEstimateKmh != null ? `${sitrep.structured.speedEstimateKmh} km/h` : "—"} />
          <KV k="Sound"             v={sitrep.structured.soundPresent == null ? "—" : sitrep.structured.soundPresent ? "Heard" : "Silent"} />
          <KV k="Payload suspicion" v={sitrep.structured.payloadSuspicion} />
          <KV k="Note"              v={sitrep.structured.freeTextNote} />
        </DetailSection>

        <DetailSection title="Media">
          {sitrep.mediaManifest.length === 0 ? (
            <Note>No media in this SITREP.</Note>
          ) : sitrep.mediaManifest.map((m) => (
            <KV key={m.id} k={`${m.kind} · ${m.id}`}
              v={`${m.status}${m.bytes ? ` · ${(m.bytes / 1024).toFixed(0)} KB` : ""}`} />
          ))}
        </DetailSection>

        <DetailSection title="Provenance">
          <KV k="Source product"      v={sitrep.source} />
          <KV k="Transfer path"       v={sitrep.transferPath} />
          <KV k="Source discipline"   v={sitrep.sourceDiscipline} />
          <KV k="Source subtype"      v={sitrep.sourceSubtype} />
          <KV k="Source SITREP id"    v={sitrep.sourceReportId} />
          <KV k="Bridge transfer id"  v={transfer?.id} />
          <KV k="Bridge delivered at" v={transfer?.deliveredAtMs ? fmtDateTime(transfer.deliveredAtMs) : "—"} />
          <KV k="Payload hash"        v={sitrep.payloadHash} />
          <KV k="Signature"           v={sitrep.signature} />
          <KV k="Schema / profile"    v={`${sitrep.schemaVersion} · ${sitrep.profileVersion}`} />
        </DetailSection>

        <DetailSection title="Related">
          <Note>Downstream correlation (linked threats / alerts / tasks) appears here once a separate workflow promotes this SITREP.</Note>
          <button onClick={() => navigate(`/reports`)} style={{
            marginTop: 8,
            padding: "8px 12px", borderRadius: 4,
            border: "1px solid var(--border)", backgroundColor: "var(--card)",
            color: "var(--foreground)", fontFamily: "'Figtree', sans-serif",
            fontSize: 12, fontWeight: 600, cursor: "pointer",
            alignSelf: "flex-start",
          }}>Open originating Reports record</button>
        </DetailSection>
      </DetailBody>
    </DetailDrawer>
  );
}

/* =====================================================================
   FALLBACK
   ===================================================================== */
function NotFound({ type, onClose }: { type: string; onClose: () => void }) {
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title="—"
        subtitle={type}
        onClose={onClose}
      />
      <DetailBody>
        <Note>Record not found.</Note>
      </DetailBody>
    </DetailDrawer>
  );
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
