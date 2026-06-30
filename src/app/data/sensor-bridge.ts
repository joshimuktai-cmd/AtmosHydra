/**
 * sensor-bridge — single source of truth for the zone → bridge mapping.
 *
 * The Atmos suite has multiple bridges deployed across the pilot AOR.
 * Each bridge handles all sensors in its sector group:
 *
 *   Pathankot AOR (sectors 1–3) → BR-AT11
 *   Adampur AOR   (sectors 4–6) → BR-AT12   (the demo edge view at /atmos-bridge)
 *   Jalandhar AOR (sectors 7–9) → BR-AT13
 *
 * Both the Atmos Web inventory (server view) and the Atmos Bridge
 * (edge view) import from this module so the Bridge ID a sensor shows
 * on one surface is the same Bridge ID it shows on the other. Updating
 * the mapping here propagates everywhere.
 */

export type BridgeId = "BR-AT11" | "BR-AT12" | "BR-AT13";

export interface BridgeRecord {
  id: BridgeId;
  aor: string;
  zoneFloor: number;       // inclusive
  zoneCeiling: number;     // inclusive
}

/** Catalogue of bridges in the pilot deployment. */
export const BRIDGE_REGISTRY: readonly BridgeRecord[] = [
  { id: "BR-AT11", aor: "Pathankot", zoneFloor: 1, zoneCeiling: 3 },
  { id: "BR-AT12", aor: "Adampur",   zoneFloor: 4, zoneCeiling: 6 },
  { id: "BR-AT13", aor: "Jalandhar", zoneFloor: 7, zoneCeiling: 9 },
];

/** Default fallback when a sensor's zone can't be parsed. Chosen so the
 *  edge demo (/atmos-bridge) and any orphan sensor still resolve to the
 *  same bridge instead of disagreeing. */
export const DEFAULT_BRIDGE_ID: BridgeId = "BR-AT12";

/** The bridge a sensor in `zoneLabel` reports through. Accepts any
 *  "Sector N", "Zone N", "N" formats — anything with a parseable
 *  integer. Returns DEFAULT_BRIDGE_ID for nullish or unparseable
 *  zones. */
export function bridgeIdForZone(zoneLabel?: string | null): BridgeId {
  if (!zoneLabel) return DEFAULT_BRIDGE_ID;
  const n = parseInt(String(zoneLabel).replace(/\D/g, ""), 10);
  if (!Number.isFinite(n)) return DEFAULT_BRIDGE_ID;
  for (const b of BRIDGE_REGISTRY) {
    if (n >= b.zoneFloor && n <= b.zoneCeiling) return b.id;
  }
  return DEFAULT_BRIDGE_ID;
}

/** Look up the registry record by id (useful for showing AOR alongside
 *  the bridge id in the Server view). */
export function bridgeById(id: BridgeId): BridgeRecord | undefined {
  return BRIDGE_REGISTRY.find((b) => b.id === id);
}
