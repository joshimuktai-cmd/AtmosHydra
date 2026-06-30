/**
 * Greedy callout placement — keeps map labels from stacking on each other.
 *
 * Items are pre-sorted by priority (foes first, then at-risk VP/recommended
 * C-UAS, then friendlies, then everything else). For each item we try the
 * compass anchors in `ANCHOR_ORDER` and pick the first one whose rectangle
 * doesn't overlap any callout already placed. If all 8 collide, the item
 * falls back to its original anchor (overlap accepted).
 *
 * All coordinates are in percentage-of-map-viewport space (0..100) because
 * the SVG overlay uses `viewBox="0 0 100 100" preserveAspectRatio="none"`.
 */

import { ANCHOR_ORDER, ANCHOR_OFFSET, type CalloutAnchor } from "./map-tokens";

export interface CalloutSeed {
  id: string;
  /** Marker centre in percentage space (0..100). */
  x: number;
  y: number;
  /** Approximate callout width / height in percentage space. */
  w: number;
  h: number;
  /** Lower number = placed first. Foes < at-risk < friendly < other. */
  priority: number;
}

export interface PlacedCallout {
  id: string;
  anchor: CalloutAnchor;
  /** Top-left corner of the callout rectangle, in percentage space. */
  rect: { x: number; y: number; w: number; h: number };
  /** Marker centre — useful for drawing a leader line. */
  origin: { x: number; y: number };
}

function rectFor(seed: CalloutSeed, anchor: CalloutAnchor): PlacedCallout["rect"] {
  const off = ANCHOR_OFFSET[anchor];
  // Width/height multiplied by 0.5 because (dx, dy) are unit-magnitude
  // offsets — we shift the callout's centre away from the marker by half
  // of its own size + a small gap, then derive the top-left corner.
  const gapX = seed.w * 0.5 + 0.8;
  const gapY = seed.h * 0.5 + 0.8;
  const cx = seed.x + off.dx * gapX;
  const cy = seed.y + off.dy * gapY;
  return { x: cx - seed.w / 2, y: cy - seed.h / 2, w: seed.w, h: seed.h };
}

function overlaps(a: PlacedCallout["rect"], b: PlacedCallout["rect"]): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function placeCallouts(seeds: CalloutSeed[]): PlacedCallout[] {
  const sorted = [...seeds].sort((a, b) => a.priority - b.priority);
  const placed: PlacedCallout[] = [];
  for (const seed of sorted) {
    let chosen: PlacedCallout | null = null;
    for (const anchor of ANCHOR_ORDER) {
      const r = rectFor(seed, anchor);
      if (!placed.some((p) => overlaps(p.rect, r))) {
        chosen = { id: seed.id, anchor, rect: r, origin: { x: seed.x, y: seed.y } };
        break;
      }
    }
    if (!chosen) {
      // All 8 collide — keep the default S anchor.
      const r = rectFor(seed, "S");
      chosen = { id: seed.id, anchor: "S", rect: r, origin: { x: seed.x, y: seed.y } };
    }
    placed.push(chosen);
  }
  return placed;
}
