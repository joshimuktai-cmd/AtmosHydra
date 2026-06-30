/**
 * CreateSitePanel — 50 % side panel form for creating a Site.
 * Covers every column from /Users/muktai/Downloads/sites.xlsx
 * (Identity · Location · Operations · Security · Notes).
 */

import React, { useMemo, useState } from "react";
import type { Site } from "../../data/mock-data";
import {
  CreatePanelShell, FormSection, FormGrid, FormField,
  FormInput, FormSelect, FormTextarea,
} from "./catalogue-form-primitives";

const SITE_CATEGORIES = [
  "Hospital", "School", "Place of Worship", "Cultural Heritage Site",
  "Government Office", "Courthouse",
  "Airport / Airstrip", "Power Station", "Dam", "Broadcast Tower",
  "Railway Station", "Bridge / Overpass", "Fuel Depot",
];
const SITE_SECTORS    = ["Civilian", "Government", "Critical Infrastructure", "Military"];
const SITE_PRIORITIES = ["Critical", "High", "Medium", "Low"];
const THREAT_LEVELS   = ["Severe", "High", "Medium", "Low"];
const TERRAIN_TYPES   = ["Urban", "Suburban", "Rural", "Mountain"];
const OCCUPANCIES     = ["Very High (>2000)", "High (500–2000)", "Medium (50–500)", "Low (<50)"];
const OPERATIONAL_HRS = ["24/7", "Business Hours", "Daytime Only"];
const STRUCTURES      = [
  "Multi-storey Building", "Single-storey Building",
  "Campus / Complex", "Open Compound", "Tower / Mast",
  "Underground / Bunker", "Open Terrain Feature",
];
const ADC             = ["Full", "Partial", "None"];
const PROTECTED       = ["Geneva Convention Protected", "Restricted Engagement Zone", "No Special Status"];

type Draft = {
  siteId: string; name: string; alias: string;
  category: string; sector: string; jurisdiction: string;
  areaName: string; lat: string; lon: string; altitudeM: string; terrainType: string;
  occupancy: string; operationalHours: string; structureType: string;
  priority: string; threatLevel: string;
  airDefenceCoverage: string; protectedStatus: string;
  analystNotes: string;
};

function emptyDraft(nextNumber: number): Draft {
  return {
    siteId: `ST ${nextNumber}`, name: "", alias: "",
    category: SITE_CATEGORIES[0], sector: SITE_SECTORS[0],
    jurisdiction: "Northern Command (J1)",
    areaName: "", lat: "", lon: "", altitudeM: "",
    terrainType: TERRAIN_TYPES[0],
    occupancy: OCCUPANCIES[3], operationalHours: OPERATIONAL_HRS[0],
    structureType: STRUCTURES[0],
    priority: SITE_PRIORITIES[2], threatLevel: THREAT_LEVELS[2],
    airDefenceCoverage: ADC[2], protectedStatus: PROTECTED[2],
    analystNotes: "",
  };
}

export function CreateSitePanel({
  nextNumber, onClose, onCreate,
}: {
  nextNumber: number;
  onClose: () => void;
  onCreate: (site: Site) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(nextNumber));
  const set = <K extends keyof Draft>(k: K) => (v: string) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const valid = useMemo(() =>
    draft.siteId.trim().length > 0 &&
    draft.name.trim().length > 0 &&
    draft.areaName.trim().length > 0,
    [draft.siteId, draft.name, draft.areaName],
  );

  function handleSave() {
    if (!valid) return;
    const idSuffix = draft.siteId.replace(/[^0-9]/g, "") || String(nextNumber);
    const site: Site = {
      id: `SITE_${idSuffix}`,
      siteId: draft.siteId.trim(),
      name: draft.name.trim(),
      alias: draft.alias.trim(),
      category: draft.category,
      sector: draft.sector,
      priority: draft.priority,
      threatLevel: draft.threatLevel,
      areaName: draft.areaName.trim(),
      lat: Number(draft.lat) || 0,
      lon: Number(draft.lon) || 0,
      altitudeM: Number(draft.altitudeM) || 0,
      terrainType: draft.terrainType,
      occupancy: draft.occupancy,
      operationalHours: draft.operationalHours,
      structureType: draft.structureType,
      airDefenceCoverage: draft.airDefenceCoverage,
      protectedStatus: draft.protectedStatus,
      jurisdiction: draft.jurisdiction.trim(),
      analystNotes: draft.analystNotes.trim(),
    };
    onCreate(site);
  }

  return (
    <CreatePanelShell
      title="New Site"
      subtitle={`Will be registered as ${draft.siteId || `ST ${nextNumber}`}`}
      onClose={onClose}
      onSave={handleSave}
      saveLabel="Create Site"
      disabled={!valid}
    >
      {/* IDENTITY */}
      <FormSection label="Identity">
        <FormGrid>
          <FormField label="Site ID" required>
            <FormInput value={draft.siteId} onChange={set("siteId")} placeholder="ST 21" />
          </FormField>
          <FormField label="Alias / Callsign">
            <FormInput value={draft.alias} onChange={set("alias")} placeholder="ANGEL-03" />
          </FormField>
        </FormGrid>
        <FormField label="Name" required>
          <FormInput value={draft.name} onChange={set("name")} placeholder="e.g. AIIMS Awantipora" />
        </FormField>
        <FormGrid>
          <FormField label="Category">
            <FormSelect value={draft.category} onChange={set("category")} options={SITE_CATEGORIES} />
          </FormField>
          <FormField label="Sector">
            <FormSelect value={draft.sector} onChange={set("sector")} options={SITE_SECTORS} />
          </FormField>
        </FormGrid>
        <FormField label="Jurisdiction">
          <FormInput value={draft.jurisdiction} onChange={set("jurisdiction")} placeholder="Northern Command (J1)" />
        </FormField>
      </FormSection>

      {/* LOCATION */}
      <FormSection label="Location">
        <FormField label="Area Name" required>
          <FormInput value={draft.areaName} onChange={set("areaName")} placeholder="Awantipora, Pulwama" />
        </FormField>
        <FormGrid>
          <FormField label="Latitude" hint="Decimal degrees, 4 dp">
            <FormInput type="number" step="0.0001" value={draft.lat} onChange={set("lat")} placeholder="33.9234" />
          </FormField>
          <FormField label="Longitude" hint="Decimal degrees, 4 dp">
            <FormInput type="number" step="0.0001" value={draft.lon} onChange={set("lon")} placeholder="74.9810" />
          </FormField>
          <FormField label="Altitude (m)">
            <FormInput type="number" value={draft.altitudeM} onChange={set("altitudeM")} placeholder="1600" />
          </FormField>
          <FormField label="Terrain">
            <FormSelect value={draft.terrainType} onChange={set("terrainType")} options={TERRAIN_TYPES} />
          </FormField>
        </FormGrid>
      </FormSection>

      {/* OPERATIONS */}
      <FormSection label="Operations">
        <FormGrid>
          <FormField label="Occupancy">
            <FormSelect value={draft.occupancy} onChange={set("occupancy")} options={OCCUPANCIES} />
          </FormField>
          <FormField label="Operational Hours">
            <FormSelect value={draft.operationalHours} onChange={set("operationalHours")} options={OPERATIONAL_HRS} />
          </FormField>
        </FormGrid>
        <FormField label="Structure Type">
          <FormSelect value={draft.structureType} onChange={set("structureType")} options={STRUCTURES} />
        </FormField>
      </FormSection>

      {/* SECURITY */}
      <FormSection label="Security">
        <FormGrid>
          <FormField label="Priority">
            <FormSelect value={draft.priority} onChange={set("priority")} options={SITE_PRIORITIES} />
          </FormField>
          <FormField label="Threat Level">
            <FormSelect value={draft.threatLevel} onChange={set("threatLevel")} options={THREAT_LEVELS} />
          </FormField>
          <FormField label="Air Defence Coverage">
            <FormSelect value={draft.airDefenceCoverage} onChange={set("airDefenceCoverage")} options={ADC} />
          </FormField>
          <FormField label="Protected Status">
            <FormSelect value={draft.protectedStatus} onChange={set("protectedStatus")} options={PROTECTED} />
          </FormField>
        </FormGrid>
      </FormSection>

      {/* NOTES */}
      <FormSection label="Notes">
        <FormField label="Analyst Notes" hint="Free-form context, history, criticality, etc.">
          <FormTextarea
            rows={5}
            value={draft.analystNotes}
            onChange={set("analystNotes")}
            placeholder="Background, criticality, secondary risks…"
          />
        </FormField>
      </FormSection>
    </CreatePanelShell>
  );
}
