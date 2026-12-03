"use client";
import { useEffect, useRef, useState } from "react";
import type { Action, Lang, Session } from "@/lib/types";
import { LANGS } from "@/lib/types";
import { CONTENT } from "@/lib/tutor/content";
import { LANG_LABEL, t } from "@/lib/i18n";
import { pretty } from "@/lib/math/pretty";
import { spokenToMath } from "@/lib/voice";
import { Notebook } from "./Notebook";
import { MicButton, useSpeak } from "./Voice";
import { Summary } from "./Summary";

export interface TutorProps {
  session: Session;
  imageSrc?: string;
  busy?: boolean;
  /** Seekho hook: every learner action goes through here (call your own backend / analytics). */
  onAction: (a: Action) => void;
  onNew: () => void;
  onTwin?: () => void;
  caption?: string;
}

const MODE_STYLE = { fast: "bg-emerald-100 text-emerald-800", steady: "bg-sky-100 text-sky-800", confused: "bg-amber-100 text-amber-900" } as const;

export function Tutor({ session: s, imageSrc, busy, onAction, onNew, onTwin, caption }: TutorProps) {
  const lang = s.lang;
  const [text, setText] = useState("");
  const [teacher, setTeacher] = useState(false);
  const [readAloud, setReadAloud] = useState(false);
  const speak = useSpeak(lang, readAloud);
  const lastSpoken = useRef(0);
  const shownAt = useRef(Date.now());
  const endRef = useRef<HTMLDivElement>(null);
  const idx = s.verification.breakIndex;

  useEffect(() => {
    shownAt.current = Date.now();
  }, [s.verification.breakIndex]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    const last = s.thread[s.thread.length - 1];
    if (s.thread.length > lastSpoken.current && last?.role === "tutor") speak(last.text);
    lastSpoken.current = s.thread.length;
  }, [s.thread, speak]);

  const onVoice = (heard: string) => setText(s.phase === "teachback" ? heard : spokenToMath(heard));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v || busy) return;
    if (s.phase === "minisolve") onAction({ type: "mini", answer: v });
    else if (s.phase === "teachback") onAction({ type: "teachback", text: v });
    else onAction({ type: "fix", text: v, elapsedMs: Date.now() - shownAt.current });
    setText("");
  };

  const placeholder =
    s.phase === "minisolve" ? `${t("answer", lang)}…` : s.phase === "teachback" ? `${t("explain", lang)}…` : `${t("rewrite", lang)} ${(idx ?? 0) + 1}…`;
  const diag = s.verification.diagnosis;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <section className="min-w-0">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">{t("yourNotebook", lang)}</h2>
        {s.transcription.problemText && <p className="mb-3 rounded-lg bg-white px-3 py-2 text-[15px] shadow-sm ring-1 ring-stone-200">{pretty(s.transcription.problemText)}</p>}
        <Notebook session={s} imageSrc={imageSrc} onEdit={(i, v) => onAction({ type: "edit_step", index: i, text: v })} readRightLabel={t("readRight", lang)} />
      </section>

      <section aria-label="Tutor" className="flex min-h-[560px] flex-col rounded-2xl border border-stone-200 bg-white shadow-[0_1px_2px_rgba(29,36,51,.06),0_12px_32px_-16px_rgba(29,36,51,.18)]">
        <header className="space-y-2 border-b border-stone-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 className="mr-auto flex items-center gap-2 text-sm font-semibold text-stone-700"><span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">S</span>{t("tutor", lang)}</h2>
            <div className={`flex overflow-hidden rounded-lg border ${s.suggestLang ? "border-[var(--accent)] ring-2 ring-orange-200" : "border-stone-300"}`}>
              {LANGS.map((l: Lang) => (
                <button key={l} onClick={() => onAction({ type: "lang", lang: l })} aria-pressed={l === lang} className={`px-2.5 py-1 text-xs ${l === lang ? "bg-stone-800 text-white" : "bg-white hover:bg-stone-100"}`}>{LANG_LABEL[l]}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${MODE_STYLE[s.learner.mode]}`} title="Confusion meter">{t(`mode_${s.learner.mode}` as "mode_fast", lang)}</span>
            <div className="flex gap-1" title="Hint ladder" role="img" aria-label={`Hints used: ${s.learner.shownLevels.length} of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={`h-2 w-5 rounded-full ${s.learner.shownLevels.includes(n) ? "bg-[var(--accent)]" : "bg-stone-200"}`} />
              ))}
            </div>
            <button type="button" aria-pressed={readAloud} onClick={() => { setReadAloud(!readAloud); if (readAloud) window.speechSynthesis?.cancel(); }} title="Read hints aloud" className={`ml-auto rounded-lg border px-2.5 py-1 text-xs ${readAloud ? "border-stone-800 bg-stone-800 text-white" : "border-stone-300 bg-white hover:bg-stone-50"}`}><span aria-hidden="true">🔊</span> Read aloud: {readAloud ? "On" : "Off"}</button>
          </div>
        </header>

        <div role="log" aria-live="polite" aria-label="Conversation" className="flex-1 space-y-3 overflow-y-auto px-4 py-4" style={{ maxHeight: 520 }}>
          {s.thread.map((m, i) => (
            <div key={i} className={`pop flex items-end gap-2 ${m.role === "student" ? "justify-end" : ""}`}>
              {m.role === "tutor" && <span aria-hidden="true" className="mb-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">S</span>}
              <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed ${m.role === "student" ? "bg-stone-800 text-white" : m.kind === "praise" ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200" : m.kind === "example" ? "bg-sky-50 ring-1 ring-sky-200" : "bg-orange-50 ring-1 ring-orange-200"}`}>
                {m.level ? <span className="tnum mb-1 block text-[11px] font-semibold uppercase tracking-wide text-stone-500">Hint {m.level}/5</span> : null}
                {m.kind === "attempt" ? <span className="font-mono">{pretty(m.text)}</span> : m.text}
              </div>
            </div>
          ))}
          {busy && <p className="text-sm text-stone-400">Thinking…</p>}
          {s.phase === "solved" && <Summary session={s} save={!caption} />}
          <div ref={endRef} />
        </div>

        {caption && <div className="border-t border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">🎬 {caption}</div>}

        <div className="border-t border-stone-200 p-3">
          {s.phase === "solved" ? (
            <div className="flex flex-wrap gap-2">
              {s.twinId && onTwin && <button onClick={onTwin} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white">{t("twin", lang)} →</button>}
              <button onClick={onNew} className="rounded-lg border border-stone-300 px-4 py-2 text-sm">{t("newProblem", lang)}</button>
            </div>
          ) : (
            <form onSubmit={submit} className="flex gap-2">
              {s.phase === "teachback" ? (
                <textarea aria-label={placeholder} name="reply" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} rows={2} className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2 text-[15px]" />
              ) : (
                <input aria-label={placeholder} name="reply" autoComplete="off" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2 font-mono text-[15px]" />
              )}
              <MicButton lang={lang} onText={onVoice} disabled={busy} label="Speak your answer" />
              <button disabled={busy} className="rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-700 disabled:opacity-50">{t("send", lang)}</button>
              <button type="button" disabled={busy} onClick={() => onAction({ type: "stuck" })} className="rounded-lg border border-stone-300 px-3 text-sm hover:bg-stone-50"><span aria-hidden="true">😕</span> {t("stuck", lang)}</button>
            </form>
          )}
        </div>

        <div className="border-t border-stone-200 px-4 py-2 text-xs">
          <button onClick={() => setTeacher(!teacher)} className="text-stone-500 underline">{teacher ? "Hide" : "Show"} teacher view (verifier evidence)</button>
          {teacher && (
            <div className="mt-2 space-y-2 font-mono text-[11px] text-stone-600">
              {diag && (
                <p>
                  Break at line {diag.stepIndex + 1}: <b>{CONTENT[diag.misconceptionId].name.en}</b> ({diag.misconceptionId}, {diag.confidence} confidence) - {diag.evidence}
                </p>
              )}
              <ul>{s.verification.checks.map((c) => <li key={c.index}>line {c.index + 1}: {c.ok === true ? "✓" : c.ok === false ? "✗" : "?"} {c.method}</li>)}</ul>
              <p>provider: {s.transcription.provider} · wrong fixes {s.learner.wrongFixes} · stuck {s.learner.stuckSignals} · mini wrong {s.learner.miniWrong}</p>
              <details><summary>analytics events ({s.events.length})</summary><pre className="whitespace-pre-wrap">{s.events.map((e) => `${e.type} ${JSON.stringify(e.meta)}`).join("\n")}</pre></details>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
