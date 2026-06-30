/**
 * CreateUASPanel — 50 % side panel form for creating a UAS asset.
 * Covers every column from /Users/muktai/Downloads/UAS.xlsx
 * (Identity · Physical · Sensors · Engagement).
 */

import React, { useMemo, useState } from "react";
import type { UASAsset } from "../../data/mock-data";
import {
  CreatePanelShell, FormSection, FormGrid, FormField,
  FormInput, FormSelect,
} from "./catalogue-form-primitives";

const UAS_CLASSES     = ["MALE UAV", "MALE UCAV", "Tactical UAV", "Tactical VTOL UAV", "Mini UAV", "Loitering UAV"];
const UAS_DEPLOYMENTS = ["Ground Launch", "VTOL Ground Launch", "Handheld Launch"];
const UAS_METHODS     = ["DRONE_INTERCEPT", "ISR", "STRIKE"];

type Draft = {
  assetId: string; name: string; manufacturer: string;
  assetClass: string; deployment: string;
  weightG: string; lengthMm: string; wingspanMm: string;
  material: string; propulsion: string;
  maxSpeedMs: string; cruiseSpeedMs: string; enduranceMin: string;
  rangeM: string; altitudeM: string; powerSource: string;
  sensors: string; link: string; navigation: string;
  method: string;
};

function emptyDraft(nextNumber: number): Draft {
  return {
    assetId: `DD ${nextNumber}`, name: "", manufacturer: "",
    assetClass: UAS_CLASSES[0], deployment: UAS_DEPLOYMENTS[0],
    weightG: "", lengthMm: "", wingspanMm: "",
    material: "", propulsion: "",
    maxSpeedMs: "", cruiseSpeedMs: "", enduranceMin: "",
    rangeM: "", altitudeM: "", powerSource: "",
    sensors: "", link: "", navigation: "",
    method: UAS_METHODS[0],
  };
}

export function CreateUASPanel({
  nextNumber, onClose, onCreate,
}: {
  nextNumber: number;
  onClose: () => void;
  onCreate: (asset: UASAsset) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(nextNumber));
  const set = <K extends keyof Draft>(k: K) => (v: string) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const valid = useMemo(() =>
    draft.assetId.trim().length > 0 && draft.name.trim().length > 0,
    [draft.assetId, draft.name],
  );

  function handleSave() {
    if (!valid) return;
    const num = (s: string) => Number(s) || 0;
    const idSuffix = draft.assetId.replace(/[^0-9]/g, "") || String(nextNumber);
    const asset: UASAsset = {
      id: `DD_${idSuffix}`,
      assetId: draft.assetId.trim(),
      name: draft.name.trim(),
      manufacturer: draft.manufacturer.trim(),
      assetClass: draft.assetClass,
      deployment: draft.deployment,
      weightG: num(draft.weightG),
      lengthMm: num(draft.lengthMm),
      wingspanMm: num(draft.wingspanMm),
      material: draft.material.trim(),
      propulsion: draft.propulsion.trim(),
      maxSpeedMs: num(draft.maxSpeedMs),
      cruiseSpeedMs: num(draft.cruiseSpeedMs),
      enduranceMin: num(draft.enduranceMin),
      rangeM: num(draft.rangeM),
      altitudeM: num(draft.altitudeM),
      powerSource: draft.powerSource.trim(),
      sensors: draft.sensors.trim(),
      link: draft.link.trim(),
      navigation: draft.navigation.trim(),
      method: draft.method,
    };
    onCreate(asset);
  }

  return (
    <CreatePanelShell
      title="New UAS Asset"
      subtitle={`Will be registered as ${draft.assetId || `DD ${nextNumber}`}`}
      onClose={onClose}
      onSave={handleSave}
      saveLabel="Create Asset"
      disabled={!valid}
    >
      {/* IDENTITY */}
      <FormSection label="Identity">
        <FormGrid>
          <FormField label="Asset ID" required>
            <FormInput value={draft.assetId} onChange={set("assetId")} placeholder="DD 11" />
          </FormField>
          <FormField label="Manufacturer">
            <FormInput value={draft.manufacturer} onChange={set("manufacturer")} placeholder="e.g. DRDO" />
          </FormField>
        </FormGrid>
        <FormField label="Name" required>
          <FormInput value={draft.name} onChange={set("name")} placeholder="e.g. Heron Mk-III" />
        </FormField>
        <FormGrid>
          <FormField label="Class">
            <FormSelect value={draft.assetClass} onChange={set("assetClass")} options={UAS_CLASSES} />
          </FormField>
          <FormField label="Deployment">
            <FormSelect value={draft.deployment} onChange={set("deployment")} options={UAS_DEPLOYMENTS} />
          </FormField>
        </FormGrid>
      </FormSection>

      {/* PHYSICAL */}
      <FormSection label="Physical">
        <FormGrid>
          <FormField label="Weight (g)">
            <FormInput type="number" value={draft.weightG} onChange={set("weightG")} placeholder="50000" />
          </FormField>
          <FormField label="Length (mm)">
            <FormInput type="number" value={draft.lengthMm} onChange={set("lengthMm")} placeholder="2500" />
          </FormField>
          <FormField label="Wingspan (mm)">
            <FormInput type="number" value={draft.wingspanMm} onChange={set("wingspanMm")} placeholder="2500" />
          </FormField>
          <FormField label="Material">
            <FormInput value={draft.material} onChange={set("material")} placeholder="Carbon fibre composite" />
          </FormField>
        </FormGrid>
        <FormField label="Propulsion">
          <FormInput value={draft.propulsion} onChange={set("propulsion")} placeholder="Fixed-wing - electric pusher" />
        </FormField>
        <FormGrid>
          <FormField label="Max Speed (m/s)">
            <FormInput type="number" value={draft.maxSpeedMs} onChange={set("maxSpeedMs")} placeholder="55" />
          </FormField>
          <FormField label="Cruise Speed (m/s)">
            <FormInput type="number" value={draft.cruiseSpeedMs} onChange={set("cruiseSpeedMs")} placeholder="38" />
          </FormField>
          <FormField label="Endurance (min)">
            <FormInput type="number" value={draft.enduranceMin} onChange={set("enduranceMin")} placeholder="60" />
          </FormField>
          <FormField label="Range (m)">
            <FormInput type="number" value={draft.rangeM} onChange={set("rangeM")} placeholder="50000" />
          </FormField>
          <FormField label="Altitude (m)">
            <FormInput type="number" value={draft.altitudeM} onChange={set("altitudeM")} placeholder="6000" />
          </FormField>
          <FormField label="Power Source">
            <FormInput value={draft.powerSource} onChange={set("powerSource")} placeholder="LiPo battery" />
          </FormField>
        </FormGrid>
      </FormSection>

      {/* SENSORS */}
      <FormSection label="Sensors">
        <FormField label="Sensors" hint="Comma-separated. e.g. EO/IR, SAR, SIGINT">
          <FormInput value={draft.sensors} onChange={set("sensors")} placeholder="EO/IR" />
        </FormField>
        <FormField label="Link / Comms">
          <FormInput value={draft.link} onChange={set("link")} placeholder="Encrypted SATCOM" />
        </FormField>
        <FormField label="Navigation">
          <FormInput value={draft.navigation} onChange={set("navigation")} placeholder="GPS, GLONASS, INS" />
        </FormField>
      </FormSection>

      {/* ENGAGEMENT */}
      <FormSection label="Engagement">
        <FormField label="Method">
          <FormSelect value={draft.method} onChange={set("method")} options={UAS_METHODS} />
        </FormField>
      </FormSection>
    </CreatePanelShell>
  );
}
