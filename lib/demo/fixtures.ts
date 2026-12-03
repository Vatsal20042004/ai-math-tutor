import type { Action } from "../types";
import type { Transcription } from "../types";
import { lineBBox, sampleById } from "./samples";

export function sampleTranscription(id: string): Transcription | null {
  const s = sampleById(id);
  if (!s) return null;
  return {
    problemText: s.problemText,
    problemEquation: s.problemEquation,
    taskType: s.taskType,
    provider: "demo",
    sourceId: s.id,
    steps: s.lines.map((text, i) => ({ id: `l${i + 1}`, text, bbox: lineBBox(i, s.lines.length, text.length) })),
  };
}

export interface PersonaStep {
  /** narration shown in the demo caption bar */
  say: string;
  action: Action;
}
export interface Persona {
  id: "A" | "B";
  sampleId: string;
  name: string;
  tagline: string;
  steps: PersonaStep[];
}

/** Student A: gets it quickly. One pointer is enough. */
export const STUDENT_A: Persona = {
  id: "A",
  sampleId: "quadratic",
  name: "Student A - Aarav",
  tagline: "Quick: one nudge and he fixes it himself",
  steps: [
    { say: "Aarav sees the pointer on line 3, spots his sign slip and rewrites it.", action: { type: "fix", text: "x = 2 or x = 3", elapsedMs: 14000 } },
  ],
};

/** Student B: stays confused. Wrong twice, then the ladder drops to smaller problems, examples, her language. */
export const STUDENT_B: Persona = {
  id: "B",
  sampleId: "brackets",
  name: "Student B - Meera",
  tagline: "Confused: the tutor changes tack instead of repeating itself",
  steps: [
    { say: "Meera tries a fix but makes a different slip (2x + 5).", action: { type: "fix", text: "2x + 5 = 14", elapsedMs: 41000 } },
    { say: "She repeats her original mistake - the AI notices she is stuck.", action: { type: "fix", text: "2x + 3 = 14" } },
    { say: "Tutor drops to a much smaller problem. Meera answers wrongly.", action: { type: "mini", answer: "5" } },
    { say: "She switches to Hindi - the same hint appears in her language.", action: { type: "lang", lang: "hi" } },
    { say: "She taps 'I'm stuck' - ladder reaches teach-back.", action: { type: "stuck" } },
    { say: "She explains the rule in her own words.", action: { type: "teachback", text: "2 multiplies both x and 3 inside the bracket" } },
    { say: "Now she rewrites line 2 correctly.", action: { type: "fix", text: "2x + 6 = 14" } },
    { say: "Line 3 is next - she fixes it.", action: { type: "fix", text: "2x = 8" } },
    { say: "And the last line.", action: { type: "fix", text: "x = 4" } },
  ],
};

export const PERSONAS = [STUDENT_A, STUDENT_B];
