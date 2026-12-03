/**
 * Mistake journal: a private, on-device record of which misconceptions a learner keeps hitting.
 * Stored in localStorage only (nothing leaves the browser). Seekho can swap `load`/`save` for their backend.
 */
import type { MisconceptionId, Session } from "./types";

export interface JournalEntry { id: MisconceptionId; at: number; hints: number; wrongFixes: number; mode: string }
const KEY = "pal-journal-v1";

export function load(): JournalEntry[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as JournalEntry[]; } catch { return []; }
}
const save = (e: JournalEntry[]) => { try { localStorage.setItem(KEY, JSON.stringify(e.slice(-200))); } catch { /* private mode */ } };

export function summarise(s: Session) {
  const ids = s.events.filter((e) => e.type === "misconception_detected").map((e) => String(e.meta.id) as MisconceptionId);
  return { ids: [...new Set(ids)], hints: s.events.filter((e) => e.type === "hint_shown").length, wrongFixes: s.learner.wrongFixes, stuck: s.learner.stuckSignals, mode: s.learner.mode };
}

export function record(s: Session): JournalEntry[] {
  const sm = summarise(s);
  const all = load();
  for (const id of sm.ids) all.push({ id, at: Date.now(), hints: sm.hints, wrongFixes: sm.wrongFixes, mode: sm.mode });
  save(all);
  return all;
}

export function counts(entries: JournalEntry[]): [MisconceptionId, number][] {
  const m = new Map<MisconceptionId, number>();
  for (const e of entries) m.set(e.id, (m.get(e.id) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
export const clear = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
