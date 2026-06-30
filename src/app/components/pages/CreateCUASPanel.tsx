/**
 * CreateCUASPanel — 50 % side panel form for creating a C-UAS asset.
 * Covers every column from /Users/muktai/Downloads/Untitled spreadsheet.xlsx
 * (Identity · Physical · Sensors · Engagement).
 */

import React, { useMemo, useState } from "react";
import type { CUASAsset } from "../../data/mock-data";
import {
  CreatePanelShell, FormSection, FormGrid, FormField,
  FormInput, FormSelect,
} from "./catalogue-form-primitives";

const CUAS_CLASSES = [
  "Integrated C-UAS", "RF Jammer", "DEW",
  "Kinetic Interceptor", "Loitering Interceptor UAV", "C2 Network",
];
const CUAS_DEPLOYMENTS = ["Vehicle Mounted", "Fixed", "Handheld", "Manpack", "Ground Launch"];
const CUAS_WAVES       = ["RF_COMPOSITE", "RF_OMNI", "RF_SECTOR", "RF_DIRECTIONAL", "DEW_BEAM", "N/A — KINETIC", "N/A"];
const CUAS_GEOMETRIES  = ["Hemisphere", "Sector", "Cone", "Beam", "N/A"];
const CUAS_METHODS     = ["Jamming", "DEW", "Kinetic", "Physical"];

type Draft = {
  assetTypeId: string; name: string; manufacturer: string;
  assetClass: string; deployment: string;
  weightKg: string; dimensionsMm: string; material: string;
  endurance: string; rangeM: string; powerSource: string; powerOutputW: string;
  sensors: string; c2Link: string;
  wave: string; geometry: string; distribution: string; behavior: string;
  coverageAz: string; coverageEl: string; method: string; quantity: string;
};

function emptyDraft(nextNumber: number): Draft {
  return {
    assetTypeId: `CD ${nextNumber}`, name: "", manufacturer: "",
    assetClass: CUAS_CLASSES[0], deployment: CUAS_DEPLOYMENTS[0],
    weightKg: "", dimensionsMm: "", material: "",
    endurance: "", rangeM: "", powerSource: "", powerOutputW: "",
    sensors: "", c2Link: "",
    wave: CUAS_WAVES[0], geometry: CUAS_GEOMETRIES[0],
    distribution: "", behavior: "",
    coverageAz: "", coverageEl: "",
    method: CUAS_METHODS[0], quantity: "",
  };
}

export function CreateCUASPanel({
  nextNumber, onClose, onCreate,
}: {
  nextNumber: number;
  onClose: () => void;
  onCreate: (asset: CUASAsset) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(nextNumber));
  const set = <K extends keyof Draft>(k: K) => (v: string) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const valid = useMemo(() =>
    draft.assetTypeId.trim().length > 0 && draft.name.trim().length > 0,
    [draft.assetTypeId, draft.name],
  );

  function handleSave() {
    if (!valid) return;
    const idSuffix = draft.assetTypeId.replace(/[^0-9]/g, "") || String(nextNumber);
    const asset: CUASAsset = {
      id: `CUAS_${idSuffix}`,
      assetTypeId: draft.assetTypeId.trim(),
      name: draft.name.trim(),
      manufacturer: draft.manufacturer.trim(),
      assetClass: draft.assetClass,
      deployment: draft.deployment,
      weightKg: draft.weightKg.trim() || "—",
      dimensionsMm: draft.dimensionsMm.trim() || "—",
      material: draft.material.trim(),
      endurance: draft.endurance.trim(),
      rangeM: Number(draft.rangeM) || 0,
      powerSource: draft.powerSource.trim(),
      powerOutputW: draft.powerOutputW.trim() || "—",
      sensors: draft.sensors.trim(),
      c2Link: draft.c2Link.trim() || "N/A",
      wave: draft.wave,
      geometry: draft.geometry,
      distribution: draft.distribution.trim() || "N/A",
      behavior: draft.behavior.trim() || "N/A",
      coverageAz: draft.coverageAz.trim() || "N/A",
      coverageEl: draft.coverageEl.trim() || "N/A",
      method: draft.method,
      quantity: Number(draft.quantity) || 0,
    };
    onCreate(asset);
  }

  return (
    <CreatePanelShell
      title="New C-UAS Asset"
      subtitle={`Will be registered as ${draft.assetTypeId || `CD ${nextNumber}`}`}
      onClose={onClose}
      onSave={handleSave}
      saveLabel="Create Asset"
      disabled={!valid}
    >
      {/* IDENTITY */}
      <FormSection label="Identity">
        <FormGrid>
          <FormField label="Asset Type ID" required>
            <FormInput value={draft.assetTypeId} onChange={set("assetTypeId")} placeholder="CD 15" />
          </FormField>
          <FormField label="Manufacturer">
            <FormInput value={draft.manufacturer} onChange={set("manufacturer")} placeholder="e.g. BEL" />
          </FormField>
        </FormGrid>
        <FormField label="Name" required>
          <FormInput value={draft.name} onChange={set("name")} placeholder="e.g. ASHWA Mk-II" />
        </FormField>
        <FormGrid>
          <FormField label="Class">
            <FormSelect value={draft.assetClass} onChange={set("assetClass")} options={CUAS_CLASSES} />
          </FormField>
          <FormField label="Deployment">
            <FormSelect value={draft.deployment} onChange={set("deployment")} options={CUAS_DEPLOYMENTS} />
          </FormField>
        </FormGrid>
      </FormSection>

      {/* PHYSICAL */}
      <FormSection label="Physical">
        <FormGrid>
          <FormField label="Weight (kg)" hint="Use '—' if not applicable">
            <FormInput value={draft.weightKg} onChange={set("weightKg")} placeholder="450" />
          </FormField>
          <FormField label="Dimensions (mm)" hint="Single value or '—'">
            <FormInput value={draft.dimensionsMm} onChange={set("dimensionsMm")} placeholder="1800" />
          </FormField>
        </FormGrid>
        <FormField label="Material">
          <FormInput value={draft.material} onChange={set("material")} placeholder="Aluminium chassis + polymer grip" />
        </FormField>
        <FormField label="Endurance" hint="Free text — e.g. '240 min' or 'Continuous (mains powered)'">
          <FormInput value={draft.endurance} onChange={set("endurance")} placeholder="240 min" />
        </FormField>
        <FormGrid>
          <FormField label="Range (m)">
            <FormInput type="number" value={draft.rangeM} onChange={set("rangeM")} placeholder="5000" />
          </FormField>
          <FormField label="Power Output (W)" hint="Use 'N/A' for kinetic systems">
            <FormInput value={draft.powerOutputW} onChange={set("powerOutputW")} placeholder="1000" />
          </FormField>
        </FormGrid>
        <FormField label="Power Source">
          <FormInput value={draft.powerSource} onChange={set("powerSource")} placeholder="Mains AC / vehicle 24 V" />
        </FormField>
      </FormSection>

      {/* SENSORS */}
      <FormSection label="Sensors">
        <FormField label="Sensors" hint="Comma-separated, or 'None'">
          <FormInput value={draft.sensors} onChange={set("sensors")} placeholder="Radar, EO/IR" />
        </FormField>
        <FormField label="Link / C2" hint="Use 'N/A' if no link">
          <FormInput value={draft.c2Link} onChange={set("c2Link")} placeholder="Multi-Band Networked, Encrypted C2" />
        </FormField>
      </FormSection>

      {/* ENGAGEMENT */}
      <FormSection label="Engagement">
        <FormGrid>
          <FormField label="Wave">
            <FormSelect value={draft.wave} onChange={set("wave")} options={CUAS_WAVES} />
          </FormField>
          <FormField label="Geometry">
            <FormSelect value={draft.geometry} onChange={set("geometry")} options={CUAS_GEOMETRIES} />
          </FormField>
          <FormField label="Distribution" hint="e.g. Layered, Centerline, N/A">
            <FormInput value={draft.distribution} onChange={set("distribution")} placeholder="Layered" />
          </FormField>
          <FormField label="Behavior" hint="e.g. Static, Pulse, Sweep, Hold, N/A">
            <FormInput value={draft.behavior} onChange={set("behavior")} placeholder="Hold" />
          </FormField>
          <FormField label="Coverage Az (°)" hint="Use 'N/A' for kinetic / DEW">
            <FormInput value={draft.coverageAz} onChange={set("coverageAz")} placeholder="360°" />
          </FormField>
          <FormField label="Coverage El (°)" hint="Use 'N/A' for kinetic / DEW">
            <FormInput value={draft.coverageEl} onChange={set("coverageEl")} placeholder="90°" />
          </FormField>
          <FormField label="Method">
            <FormSelect value={draft.method} onChange={set("method")} options={CUAS_METHODS} />
          </FormField>
          <FormField label="Quantity">
            <FormInput type="number" value={draft.quantity} onChange={set("quantity")} placeholder="12" />
          </FormField>
        </FormGrid>
      </FormSection>
    </CreatePanelShell>
  );
}
