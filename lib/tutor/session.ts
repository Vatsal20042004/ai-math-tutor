/**
 * The tutoring state machine. Pure and framework-free: (Session, Action) -> Session.
 * The same functions run behind /api/act, in the persona tests and in the scripted demo.
 *
 * Policy in one paragraph: show a pointer at the broken line (L1). If the student fixes it themselves
 * we are done (fast path). Otherwise climb a ladder - diagnostic question (L2), smaller problem (L3),
 * worked example with different numbers (L4), teach-back (L5) - never repeating a hint. Two wrong
 * fixes, two "I'm stuck" taps or two wrong mini-answers flip the learner to `confused`, which skips
 * straight to bite-sized scaffolding and suggests the mother tongue.
 */
import type { Action, Diagnosis, Lang, Learner, Message, Phase, Session, Step, TutorEvent, Transcription } from "../types";
import { verify, truthPoints } from "../math/check";
import { parseStep } from "../math/parse";
import { CONTENT, UI_TEXT } from "./content";
import { leaks } from "./leakGuard";
import { twinOf } from "../demo/samples";

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

function freshLearner(): Learner {
  return { mode: "steady", hintLevel: 0, wrongFixes: 0, stuckSignals: 0, miniWrong: 0, shownLevels: [] };
}

function ev(s: Session, type: TutorEvent["type"], meta: TutorEvent["meta"] = {}) {
  s.events.push({ type, meta });
}

const runVerify = (t: Transcription, steps: Step[]) => verify(t.problemEquation, t.taskType, steps);

function hintMessage(s: Session, level: number): Message {
  const diag = s.verification.diagnosis as Diagnosis;
  const n = diag.stepIndex + 1;
  const c = CONTENT[diag.misconceptionId];
  const lang = s.lang;
  let msg: Message;
  switch (level) {
    case 1:
      msg = { role: "tutor", kind: "pointer", level, text: UI_TEXT.pointer(n, lang) };
      break;
    case 2:
      msg = { role: "tutor", kind: "question", level, text: c.question[lang] };
      break;
    case 3:
      msg = { role: "tutor", kind: "minisolve", level, text: c.mini.question[lang], mini: { id: diag.misconceptionId, question: c.mini.question[lang] } };
      break;
    case 4:
      msg = { role: "tutor", kind: "example", level, text: c.example[lang] };
      break;
    default:
      msg = { role: "tutor", kind: "teachback", level: 5, text: UI_TEXT.teachback(n, lang) };
  }
  // belt and braces: a hint that would state the final answer is replaced by the plain pointer
  if (leaks(msg.text, truthPoints(s.transcription.problemEquation))) {
    return { role: "tutor", kind: "pointer", level, text: UI_TEXT.pointer(n, lang) };
  }
  return msg;
}

function showLevel(s: Session, level: number) {
  s.learner.hintLevel = level;
  if (!s.learner.shownLevels.includes(level)) s.learner.shownLevels.push(level);
  const phase: Phase = level === 3 ? "minisolve" : level === 5 ? "teachback" : "fixing";
  s.phase = phase;
  s.activeMini = level === 3 ? s.verification.diagnosis?.misconceptionId : undefined;
  s.thread.push(hintMessage(s, level));
  ev(s, "hint_shown", { level, misconception: s.verification.diagnosis?.misconceptionId ?? "" });
}

function updateMode(s: Session) {
  const l = s.learner;
  const was = l.mode;
  if (l.wrongFixes >= 2 || l.stuckSignals >= 2 || l.miniWrong >= 2) l.mode = "confused";
  if (l.mode !== was) {
    ev(s, "mode_changed", { from: was, to: l.mode });
    if (l.mode === "confused") {
      s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.confusedCare(s.lang) });
      s.suggestLang = s.lang === "en";
    }
  }
}

/** next ladder level to show; confused learners skip abstract hints and go to a smaller problem */
function nextLevel(s: Session): number {
  const l = s.learner;
  let lvl = l.hintLevel + 1;
  if (l.mode === "confused") lvl = Math.max(lvl, 3);
  while (lvl <= 5 && l.shownLevels.includes(lvl)) lvl++;
  return lvl;
}

function escalate(s: Session) {
  const lvl = nextLevel(s);
  if (lvl > 5) {
    const n = (s.verification.breakIndex ?? 0) + 1;
    s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.ceiling(n, s.lang) });
    return;
  }
  showLevel(s, lvl);
}

function beginBreak(s: Session) {
  s.learner.hintLevel = 0;
  s.learner.shownLevels = [];
  s.activeMini = undefined;
  const d = s.verification.diagnosis!;
  ev(s, "misconception_detected", { id: d.misconceptionId, line: d.stepIndex + 1, confidence: d.confidence });
  showLevel(s, s.learner.mode === "confused" ? 2 : 1);
}

function finish(s: Session) {
  const status = s.verification.status;
  s.phase = "solved";
  s.activeMini = undefined;
  if (status === "solved") {
    const l = s.learner;
    const fast = l.wrongFixes === 0 && l.stuckSignals === 0 && l.hintLevel <= 2 && l.miniWrong === 0;
    if (fast && l.wrongFixes === 0) l.mode = "fast";
    ev(s, "solved", { mode: l.mode, wrongFixes: l.wrongFixes, stuck: l.stuckSignals, hintLevel: l.hintLevel });
    s.thread.push({ role: "tutor", kind: "praise", text: l.mode === "fast" ? UI_TEXT.solvedFast(s.lang) : UI_TEXT.solvedSteady(s.lang) });
    s.twinId = twinOf(s.transcription.sourceId)?.id;
  } else {
    s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.validSoFar(s.lang) });
  }
}

function unreadableNote(s: Session) {
  const bad = s.verification.checks.find((c) => c.ok === null && c.method.startsWith("could not read"));
  if (bad) s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.unreadable(bad.index + 1, s.lang) });
}

export function startSession(t: Transcription, lang: Lang): Session {
  const s: Session = {
    id: `${t.sourceId ?? "upload"}-${t.steps.length}`,
    lang,
    transcription: clone(t),
    steps: clone(t.steps),
    verification: { status: "valid_so_far", checks: [] },
    learner: freshLearner(),
    phase: "fixing",
    thread: [],
    events: [],
    suggestLang: false,
  };
  ev(s, "session_started", { provider: t.provider, lines: t.steps.length });
  s.verification = runVerify(t, s.steps);
  unreadableNote(s);
  if (s.verification.status === "broken") beginBreak(s);
  else finish(s);
  return s;
}

export function act(prev: Session, a: Action): Session {
  const s = clone(prev);
  switch (a.type) {
    case "lang": {
      s.lang = a.lang;
      if (s.verification.status === "broken" && s.learner.hintLevel > 0 && s.phase !== "solved") {
        s.thread.push(hintMessage(s, s.learner.hintLevel)); // same hint again, in the new language
      }
      return s;
    }

    case "edit_step": {
      // the student corrects what the AI read from the photo - never judged as a mistake
      s.steps[a.index] = { ...s.steps[a.index], text: a.text };
      s.transcription.steps = clone(s.steps);
      s.verification = runVerify(s.transcription, s.steps);
      s.thread.push({ role: "student", kind: "attempt", text: `✎ line ${a.index + 1}: ${a.text}` });
      unreadableNote(s);
      if (s.verification.status === "broken") beginBreak(s);
      else finish(s);
      return s;
    }

    case "fix": {
      if (s.verification.status !== "broken") return s;
      const idx = s.verification.breakIndex!;
      const n = idx + 1;
      if (parseStep(a.text).kind === "bad") {
        s.thread.push({ role: "tutor", kind: "info", text: { en: "I couldn't read that as maths. Write it like: 2x + 6 = 14", hi: "मैं इसे गणित के रूप में नहीं पढ़ पाया। ऐसे लिखिए: 2x + 6 = 14", kn: "ಇದನ್ನು ಗಣಿತವಾಗಿ ಓದಲಾಗಲಿಲ್ಲ. ಹೀಗೆ ಬರೆಯಿರಿ: 2x + 6 = 14" }[s.lang] });
        return s;
      }
      s.thread.push({ role: "student", kind: "attempt", text: a.text });
      if (s.learner.firstFixMs === undefined && a.elapsedMs !== undefined) s.learner.firstFixMs = a.elapsedMs;
      s.steps[idx] = { ...s.steps[idx], text: a.text };
      const v = runVerify(s.transcription, s.steps);
      const stillBroken = v.status === "broken" && v.breakIndex === idx;
      ev(s, "fix_attempted", { line: n, correct: !stillBroken, level: s.learner.hintLevel });
      s.verification = v;
      if (stillBroken) {
        s.learner.wrongFixes++;
        updateMode(s);
        s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.stillWrong(n, s.lang) });
        escalate(s);
        return s;
      }
      ev(s, "self_corrected", { line: n, level: s.learner.hintLevel, wrongFixes: s.learner.wrongFixes });
      s.thread.push({ role: "tutor", kind: "praise", text: UI_TEXT.lineFixed(n, s.lang) });
      if (v.status === "broken") beginBreak(s);
      else finish(s);
      return s;
    }

    case "stuck": {
      if (s.verification.status !== "broken" || s.phase === "solved") return s;
      s.learner.stuckSignals++;
      ev(s, "stuck_signal", { level: s.learner.hintLevel });
      updateMode(s);
      escalate(s);
      return s;
    }

    case "mini": {
      if (s.phase !== "minisolve" || !s.activeMini) return s;
      const c = CONTENT[s.activeMini as keyof typeof CONTENT];
      const norm = (x: string) => x.toLowerCase().replace(/[−–]/g, "-").replace(/[\s.]/g, "").replace(/^[a-z]=/, "");
      const given = norm(a.answer);
      const ok = c.mini.accept.includes("*") ? given.length >= 2 : c.mini.accept.map(norm).includes(given);
      s.thread.push({ role: "student", kind: "mini_answer", text: a.answer });
      ev(s, "mini_answered", { correct: ok, id: s.activeMini });
      const n = (s.verification.breakIndex ?? 0) + 1;
      if (ok) {
        s.thread.push({ role: "tutor", kind: "praise", text: UI_TEXT.miniRight(n, s.lang) });
        s.phase = "fixing";
        s.activeMini = undefined;
      } else {
        s.learner.miniWrong++;
        updateMode(s);
        s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.miniWrong(s.lang) });
        showLevel(s, 4);
      }
      return s;
    }

    case "teachback": {
      if (s.phase !== "teachback") return s;
      const words = a.text.trim().split(/\s+/).filter(Boolean).length;
      s.thread.push({ role: "student", kind: "explanation", text: a.text });
      const n = (s.verification.breakIndex ?? 0) + 1;
      if (words < 4) {
        s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.teachbackShort(s.lang) });
        return s;
      }
      ev(s, "teachback_submitted", { words });
      s.thread.push({ role: "tutor", kind: "info", text: UI_TEXT.teachbackThanks(n, s.lang) });
      s.phase = "fixing";
      return s;
    }
  }
}
