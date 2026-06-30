/**
 * Confidence band — single source of truth for turning a 0–1 confidence score
 * into a High / Med / Low label. Used across Inventory (foe records) and the
 * Map (track / enemy classification) so the picture reads consistently.
 *
 *   ≥ 0.80 → High   ·   ≥ 0.55 → Med   ·   else → Low
 */
export type ConfidenceBand = "High" | "Med" | "Low";

export function confidenceBand(v: number): ConfidenceBand {
  return v >= 0.8 ? "High" : v >= 0.55 ? "Med" : "Low";
}
