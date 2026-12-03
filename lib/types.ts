/** Shared contracts. Pure data - no framework imports, so Seekho can reuse them anywhere. */

export type Lang = "en" | "hi" | "kn";
export const LANGS: Lang[] = ["en", "hi", "kn"];

/** Bounding box as fractions (0..1) of the photo's width/height. */
export interface BBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Step {
  id: string;
  /** math in plain mathjs-style text, e.g. "x^2 - 5x + 6 = 0" */
  text: string;
  bbox?: BBox;
}

export type TaskType = "solve" | "prove" | "simplify";

export interface Transcription {
  problemText: string;
  /** machine-readable form of the question, e.g. "x^2 - 5x + 6 = 0" or "2x + y = 7; x - y = 2" */
  problemEquation?: string;
  taskType: TaskType;
  steps: Step[];
  provider: string;
  /** which sample / source this came from (for the offline demo + analytics) */
  sourceId?: string;
}

export type MisconceptionId =
  | "sign_error"
  | "factor_root_sign"
  | "transposition_sign"
  | "square_of_sum"
  | "distribution"
  | "one_side_only"
  | "zero_product_nonzero"
  | "lost_solution"
  | "calculation_slip"
  | "unknown";

export interface Diagnosis {
  misconceptionId: MisconceptionId;
  confidence: "high" | "medium" | "low";
  /** index of the broken step (0-based) */
  stepIndex: number;
  /** machine-readable evidence for the "teacher view" (never shown to the student as the answer) */
  evidence: string;
}

export interface StepCheck {
  index: number;
  /** true = consistent with previous line, false = broke here, null = could not be verified */
  ok: boolean | null;
  method: string;
}

export interface Verification {
  status: "solved" | "valid_so_far" | "broken";
  breakIndex?: number;
  checks: StepCheck[];
  diagnosis?: Diagnosis;
}

export type HintKind =
  | "pointer"
  | "question"
  | "minisolve"
  | "example"
  | "teachback"
  | "praise"
  | "info";

export interface Message {
  role: "tutor" | "student";
  kind: HintKind | "attempt" | "mini_answer" | "explanation";
  text: string;
  level?: number;
  /** sub-problem the student must answer (answer is checked server-side) */
  mini?: { id: string; question: string };
}

export type LearnerMode = "fast" | "steady" | "confused";

export interface Learner {
  mode: LearnerMode;
  hintLevel: number; // 0 = nothing shown yet, 1..5 ladder
  wrongFixes: number;
  stuckSignals: number;
  miniWrong: number;
  /** ms between seeing the pointer and the first fix attempt */
  firstFixMs?: number;
  /** levels already shown for the current break (a hint is never repeated) */
  shownLevels: number[];
}

export type Phase = "fixing" | "minisolve" | "teachback" | "solved";

export interface TutorEvent {
  type:
    | "session_started"
    | "misconception_detected"
    | "hint_shown"
    | "fix_attempted"
    | "self_corrected"
    | "stuck_signal"
    | "mode_changed"
    | "mini_answered"
    | "teachback_submitted"
    | "solved";
  meta: Record<string, string | number | boolean>;
}

export interface Session {
  id: string;
  lang: Lang;
  transcription: Transcription;
  /** current working lines (the student's lines with their fixes applied) */
  steps: Step[];
  verification: Verification;
  learner: Learner;
  phase: Phase;
  thread: Message[];
  events: TutorEvent[];
  /** UI nudge: suggest switching to the mother tongue */
  suggestLang: boolean;
  /** harder twin problem offered to quick students */
  twinId?: string;
  /** misconception id of the break currently being worked on */
  activeMini?: string;
}

export type Action =
  | { type: "fix"; text: string; elapsedMs?: number }
  | { type: "stuck" }
  | { type: "mini"; answer: string }
  | { type: "teachback"; text: string }
  | { type: "lang"; lang: Lang }
  | { type: "edit_step"; index: number; text: string };
