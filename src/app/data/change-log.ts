/**
 * change-log — in-memory edit history keyed by record id, shared by the
 * Catalogue (models) and Inventory detail panels. Each edit appends a row;
 * the detail "History" section renders them newest-first.
 */

export interface ChangeEntry {
  at: number;     // epoch ms
  by: string;     // actor name
  note: string;   // what changed
}

const store: Record<string, ChangeEntry[]> = {};

/** Append a change-log entry for a record (called from save/edit handlers). */
export function addChange(id: string, by: string, note: string): void {
  (store[id] ??= []).push({ at: Date.now(), by, note });
}

/** Live (user-made) entries for a record, newest first. */
export function getChanges(id: string): ChangeEntry[] {
  return [...(store[id] ?? [])].sort((a, b) => b.at - a.at);
}

const SEED_ACTORS = ["Maj S. Jadhav", "Capt R. Nair", "Lt A. Bose", "Lt Col A. Menon"];

/** Deterministic seed history so a record's log is never empty. `createdMs`
 *  anchors the "created" row; a couple of synthetic edits follow. */
export function seededChanges(id: string, createdNote: string, createdMs: number): ChangeEntry[] {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const actor = (i: number) => SEED_ACTORS[(h + i) % SEED_ACTORS.length];
  const day = 86_400_000;
  return [
    { at: createdMs, by: actor(0), note: createdNote },
    { at: createdMs + 3 * day, by: actor(1), note: "Specifications updated" },
    { at: createdMs + 9 * day, by: actor(2), note: "Status reviewed" },
  ];
}

/** Combined history (seed + live edits), newest first. */
export function historyFor(id: string, createdNote: string, createdMs: number): ChangeEntry[] {
  return [...seededChanges(id, createdNote, createdMs), ...(store[id] ?? [])]
    .sort((a, b) => b.at - a.at);
}
