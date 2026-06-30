/**
 * CatalogueDetailPanel — read-only detail surface for UAS / C-UAS catalogue
 * records. Atmos Web spec §10.3.
 *
 * UI matches the Sensors side panel pattern: stacked DetailSection cards,
 * no tab rail. Pilot Admin sees an Edit action in the header.
 */

import React from "react";
import type { UASAsset, CUASAsset } from "../../data/mock-data";
import type { SensorType } from "../../data/sensor-types";
import { historyFor } from "../../data/change-log";
import {
  DetailDrawer, DetailHeader, DetailBody, DetailSection, KV,
  EditDeleteFooter, ChangeLogRows,
} from "../shared/DetailDrawer";

type CatMeta = { lastUpdatedBy?: string; lastUpdatedAt?: number; changeNote?: string };
type UasRecord  = UASAsset  & CatMeta;
type CuasRecord = CUASAsset & CatMeta;

interface SharedProps {
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

/* =====================================================================
   UAS TYPE
   ===================================================================== */
export function UasTypeDetailPanel({
  record, onClose, onEdit, onDelete,
}: { record: UasRecord } & SharedProps) {
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.name}
        subtitle={`UAS Type · ${record.assetId} · ${record.manufacturer} · ${record.assetClass}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Identity">
          <KV k="ID"           v={record.assetId} />
          <KV k="Name"         v={record.name} />
          <KV k="Manufacturer" v={record.manufacturer} />
          <KV k="Country"      v={record.country ?? "India"} />
          <KV k="Class"        v={record.assetClass} />
        </DetailSection>

        <DetailSection title="Physical">
          <KV k="Weight"     v={`${(record.weightG / 1000).toLocaleString()} kg`} />
          <KV k="Length"     v={`${+(record.lengthMm / 1000).toFixed(2)} m`} />
          <KV k="Breadth"    v={`${+((record.breadthMm ?? record.wingspanMm) / 1000).toFixed(2)} m`} />
          <KV k="Height"     v={`${+((record.heightMm ?? 0) / 1000).toFixed(2)} m`} />
          <KV k="Material"   v={record.material} />
          <KV k="Propulsion" v={record.propulsion} />
          <KV k="Payload"    v={record.payload} />
        </DetailSection>

        <DetailSection title="Specifications">
          <KV k="Power Source"  v={record.powerSource} />
          <KV k="Range"         v={`${(record.rangeM / 1000).toLocaleString()} km`} />
          <KV k="Endurance"     v={`${+(record.enduranceMin / 60).toFixed(1)} hr`} />
          <KV k="Max Speed"     v={`${Math.round(record.maxSpeedMs * 3.6)} km/h`} />
          <KV k="Cruise Speed"  v={`${Math.round(record.cruiseSpeedMs * 3.6)} km/h`} />
          <KV k="Max Altitude"  v={`${record.altitudeM.toLocaleString()} m AGL`} />
        </DetailSection>

        <DetailSection title="Engagement">
          <KV k="Sensors"    v={record.sensors} />
          <KV k="GCS Link"   v={record.link} />
          <KV k="Navigation" v={record.navigation} />
        </DetailSection>

        <DetailSection title="History">
          <ChangeLogRows entries={historyFor(record.assetId, "Created", record.lastUpdatedAt ?? Date.parse("2026-04-01"))} />
        </DetailSection>

      </DetailBody>
      {(onEdit || onDelete) && (
        <EditDeleteFooter onEdit={onEdit} onDelete={onDelete} />
      )}
    </DetailDrawer>
  );
}

/* =====================================================================
   C-UAS TYPE
   ===================================================================== */
export function CuasTypeDetailPanel({
  record, onClose, onEdit, onDelete,
}: { record: CuasRecord } & SharedProps) {
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.name}
        subtitle={`C-UAS Type · ${record.assetTypeId} · ${record.manufacturer} · ${record.assetClass}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Identity">
          <KV k="ID"           v={record.assetTypeId} />
          <KV k="Name"         v={record.name} />
          <KV k="Manufacturer" v={record.manufacturer} />
          <KV k="Country"      v={record.country ?? "India"} />
          <KV k="Class"        v={record.assetClass} />
          <KV k="Deployment"   v={record.deployment} />
        </DetailSection>

        <DetailSection title="Physical">
          <KV k="Weight"  v={record.weightKg  ? `${record.weightKg} kg` : undefined} />
          <KV k="Length"  v={record.lengthMm  ? `${record.lengthMm} m`  : undefined} />
          <KV k="Breadth" v={record.breadthMm ? `${record.breadthMm} m` : undefined} />
          <KV k="Height"  v={record.heightMm  ? `${record.heightMm} m`  : undefined} />
        </DetailSection>

        <DetailSection title="Specifications">
          <KV k="Power Source" v={record.powerSource} />
          <KV k="Peak Power"   v={record.powerOutputW ? `${record.powerOutputW} kW` : undefined} />
          <KV k="Range"        v={`${record.rangeM.toLocaleString()} m`} />
          <KV k="Endurance"    v={record.endurance ? `${record.endurance} hr` : undefined} />
        </DetailSection>

        <DetailSection title="Engagement">
          <KV k="Frequency Range"  v={record.frequencyRange} />
          <KV k="Geometry"         v={record.geometry} />
          <KV k="Distribution"     v={record.distribution} />
          <KV k="Behavior"         v={record.behavior} />
          <KV k="Coverage Az"      v={record.coverageAz ? `${record.coverageAz}°` : undefined} />
          <KV k="Coverage El"      v={record.coverageEl ? `${record.coverageEl}°` : undefined} />
          <KV k="Method"           v={record.method} />
          <KV k="EM Visualisation" v={record.emVisualisation ?? record.wave} />
        </DetailSection>

        <DetailSection title="History">
          <ChangeLogRows entries={historyFor(record.assetTypeId, "Created", record.lastUpdatedAt ?? Date.parse("2026-04-01"))} />
        </DetailSection>

      </DetailBody>
      {(onEdit || onDelete) && (
        <EditDeleteFooter onEdit={onEdit} onDelete={onDelete} />
      )}
    </DetailDrawer>
  );
}

/* =====================================================================
   SENSOR TYPE
   ===================================================================== */
export function SensorTypeDetailPanel({
  record, onClose, onEdit, onDelete,
}: { record: SensorType; onClose: () => void; onEdit?: () => void; onDelete?: () => void }) {
  return (
    <DetailDrawer width={736} onClose={onClose}>
      <DetailHeader
        title={record.typeName}
        subtitle={`Sensor Type · ${record.kind} · ${record.make} ${record.model} · ${record.id}`}
        onClose={onClose}
      />
      <DetailBody>
        <DetailSection title="Identity">
          <KV k="ID"           v={record.id} />
          <KV k="Name"         v={record.typeName} />
          <KV k="Manufacturer" v={record.make} />
          <KV k="Country"      v={record.country ?? "India"} />
          <KV k="Type"         v={record.kind} />
          <KV k="Deployment"   v={record.deployment || record.deploymentNote || "Fixed mast"} />
        </DetailSection>

        <DetailSection title="Physical">
          <KV k="Weight"  v={record.weightKg  != null ? `${record.weightKg} kg` : undefined} />
          <KV k="Length"  v={record.lengthMm  != null ? `${record.lengthMm} m`  : undefined} />
          <KV k="Breadth" v={record.breadthMm != null ? `${record.breadthMm} m` : undefined} />
          <KV k="Height"  v={record.heightMm  != null ? `${record.heightMm} m`  : undefined} />
        </DetailSection>

        <DetailSection title="Specifications">
          <KV k="Power Source" v={record.powerSource || "24V DC · field PSU"} />
          <KV k="Range"        v={`${record.typicalRangeKm} km`} />
          <KV k="Coverage Az"  v={`${record.azimuthCoverageDeg}°`} />
          <KV k="Coverage El"  v={record.elevationCoverageDeg != null ? `${record.elevationCoverageDeg}°` : undefined} />
        </DetailSection>

        <DetailSection title="Data">
          <KV k="Data Format"     v={record.dataFormat || "Binary frames"} />
          <KV k="Output Protocol" v={record.outputProtocol || "Asterix CAT-48"} />
        </DetailSection>

        <DetailSection title="History">
          <ChangeLogRows entries={historyFor(record.id, "Created", record.lastUpdatedAt ?? Date.parse("2026-04-01"))} />
        </DetailSection>

      </DetailBody>
      {(onEdit || onDelete) && (
        <EditDeleteFooter onEdit={onEdit} onDelete={onDelete} />
      )}
    </DetailDrawer>
  );
}
