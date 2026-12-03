"use client";
import { useEffect, useRef, useState } from "react";
import type { Action, Lang, Session } from "@/lib/types";
import { LANGS } from "@/lib/types";
import { Tutor } from "@/components/Tutor";
import { analyze, fileToDataUrl, sendAction } from "@/lib/client";
import { SAMPLES, twinOf } from "@/lib/demo/samples";
import { PERSONAS, type Persona } from "@/lib/demo/fixtures";
import { LANG_LABEL, t } from "@/lib/i18n";
import { pretty } from "@/lib/math/pretty";
import { Journal } from "@/components/Journal";

interface Typed { problemText: string; problemEquation: string; sourceId?: string; note?: string }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [session, setSession] = useState<Session | null>(null);
  const [imageSrc, setImageSrc] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [caption, setCaption] = useState<string>();
  const [health, setHealth] = useState<{ provider: string; canReadPhotos: boolean }>();
  const [typed, setTyped] = useState<Typed>({ problemText: "", problemEquation: "" });
  const [lines, setLines] = useState("");
  const playing = useRef(false);

  useEffect(() => { fetch("/api/health").then((r) => r.json()).then(setHealth).catch(() => {}); }, []);

  const guard = async (fn: () => Promise<void>) => {
    setBusy(true); setError(undefined);
    try { await fn(); } catch (e) {
      const m = e instanceof Error ? e.message : "";
      setError(m === "no_provider" ? "Reading photos needs a model key - see README (free Gemini key). Meanwhile try a sample notebook or type your steps." : m === "rate_limited" ? "Too many requests - wait a minute." : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  };

  const startSample = (id: string, l: Lang = lang) => guard(async () => { setImageSrc(`/api/sample/${id}`); setSession(await analyze({ mode: "sample", sampleId: id, lang: l })); });
  const startPhoto = (f: File) => guard(async () => { const url = await fileToDataUrl(f); setImageSrc(url); setSession(await analyze({ mode: "photo", image: url, lang })); });
  const startTyped = () => guard(async () => {
    setImageSrc(undefined);
    setSession(await analyze({ mode: "typed", problemText: typed.problemText, problemEquation: typed.problemEquation || undefined, lines: lines.split("\n"), lang, sourceId: typed.sourceId }));
  });
  const doAction = async (a: Action) => { if (!session) return; await guard(async () => { const next = await sendAction(session, a); if (a.type === "lang") setLang(a.lang); setSession(next); }); };

  const reset = () => { playing.current = false; setSession(null); setCaption(undefined); setImageSrc(undefined); setLines(""); };
  const goTwin = () => {
    const tw = twinOf(session?.transcription.sourceId);
    if (!tw) return;
    setSession(null); setImageSrc(undefined); setLines("");
    setTyped({ problemText: tw.problemText, problemEquation: tw.problemEquation, sourceId: tw.id, note: tw.title });
  };

  const play = async (p: Persona) => {
    reset(); playing.current = true;
    setCaption(`${p.name} - ${p.tagline}`);
    setBusy(true);
    let s = await analyze({ mode: "sample", sampleId: p.sampleId, lang: "en" });
    setLang("en"); setImageSrc(`/api/sample/${p.sampleId}`); setSession(s); setBusy(false);
    await sleep(3500);
    for (const st of p.steps) {
      if (!playing.current) return;
      setCaption(st.say);
      await sleep(2600);
      setBusy(true);
      s = await sendAction(s, st.action);
      if (st.action.type === "lang") setLang(st.action.lang);
      setSession(s); setBusy(false);
      await sleep(2200);
    }
    setCaption(`${p.name} - done. ${s.learner.mode === "fast" ? "Solved with a single nudge." : "Solved after the tutor adapted: smaller problem, worked example, mother tongue, teach-back."}`);
  };

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h1 translate="no" className="text-2xl font-extrabold tracking-tight">Point at the <span className="text-[var(--accent)]">Line</span></h1>
          <p className="text-sm text-stone-600">{t("tagline", lang)}</p>
        </div>
        {!session && (
          <div className="flex overflow-hidden rounded-lg border border-stone-300">
            {LANGS.map((l) => <button key={l} onClick={() => setLang(l)} className={`px-3 py-1.5 text-sm ${l === lang ? "bg-stone-800 text-white" : "bg-white"}`}>{LANG_LABEL[l]}</button>)}
          </div>
        )}
        <span className="rounded-full bg-stone-200 px-3 py-1 text-xs text-stone-700">{health ? (health.canReadPhotos ? `model: ${health.provider}` : "offline demo mode") : "…"}</span>
      </header>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}

      {!session ? (
        <div className="space-y-8">
          <section className="rounded-3xl bg-stone-900 px-6 py-8 text-white sm:px-10 sm:py-10">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-orange-300">Class 10 maths · English · हिन्दी · ಕನ್ನಡ</p>
            <h2 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Stuck on a sum? Don&apos;t get the answer. Get shown <span className="text-orange-300">the exact line</span> where it bent.</h2>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {[["1", "Snap or type", "Photo of the question and your working."], ["2", "We check every line", "A maths engine - not a guess - finds the first broken step."], ["3", "You fix it", "Hints climb gently: pointer, question, smaller sum, example, teach-back."]].map(([n, h, d]) => (
                <li key={n} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15"><span className="tnum mb-2 grid h-7 w-7 place-items-center rounded-full bg-orange-400 text-sm font-bold text-stone-900">{n}</span><b className="block">{h}</b><span className="text-sm text-stone-300">{d}</span></li>
              ))}
            </ol>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs text-stone-200">
              {["Never reveals the answer", "Works offline - no key needed", "Voice in & read-aloud", "Private: nothing stored on a server"].map((b) => <li key={b} className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">✓ {b}</li>)}
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
            <h2 className="mb-1 font-bold">🎬 Watch the two demo students</h2>
            <p className="mb-3 text-sm text-stone-700">Same tutor, two very different learners. Plays automatically with captions.</p>
            <div className="flex flex-wrap gap-3">
              {PERSONAS.map((p) => (
                <button key={p.id} disabled={busy} onClick={() => play(p)} className="rounded-xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-amber-300 hover:bg-amber-100 disabled:opacity-50">
                  <b>▶ {p.name}</b><br /><span className="text-sm text-stone-600">{p.tagline}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 font-bold">{t("pickSample", lang)}</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {SAMPLES.map((s) => (
                <button key={s.id} disabled={busy} onClick={() => startSample(s.id)} className="card overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-sm disabled:opacity-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/sample/${s.id}`} alt={`Handwritten attempt: ${s.title}`} width={1000} height={560} loading="lazy" className="h-36 w-full object-cover object-top" />
                  <div className="p-3"><b>{s.title}</b><p className="text-sm text-stone-600">{pretty(s.blurb)}</p></div>
                </button>
              ))}
            </div>
          </section>

          <Journal lang={lang} />

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-stone-300 bg-white p-4">
              <h2 className="mb-2 font-bold">📷 {t("upload", lang)}</h2>
              <p className="mb-3 text-sm text-stone-600">Photo of the question and your working. {health && !health.canReadPhotos ? "Needs a model key (README) - samples and typing work without one." : ""}</p>
              <input type="file" aria-label="Upload notebook photo" accept="image/*" capture="environment" disabled={busy} onChange={(e) => e.target.files?.[0] && startPhoto(e.target.files[0])} className="text-sm" />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); startTyped(); }} className="rounded-2xl border border-stone-300 bg-white p-4">
              <h2 className="mb-2 font-bold">⌨️ {typed.note ? `${typed.note}: ` : ""}{t("typeIt", lang)}</h2>
              <input value={typed.problemText} onChange={(e) => setTyped({ ...typed, problemText: e.target.value })} aria-label="Question" name="question" autoComplete="off" placeholder="Question, e.g. Solve 2x + 3 = 11…" className="mb-2 w-full rounded border border-stone-300 px-2 py-1.5 text-sm" />
              <input value={typed.problemEquation} onChange={(e) => setTyped({ ...typed, problemEquation: e.target.value })} aria-label="Equation" name="equation" autoComplete="off" spellCheck={false} placeholder="Equation, e.g. x^2 - 5x + 6 = 0 (optional)…" className="mb-2 w-full rounded border border-stone-300 px-2 py-1.5 font-mono text-sm" />
              <textarea aria-label="Your working, one line per row" name="working" autoComplete="off" spellCheck={false} value={lines} onChange={(e) => setLines(e.target.value)} rows={4} placeholder={"One line of your working per row:\nx^2 - 5x + 6 = 0\n(x - 2)(x - 3) = 0\nx = 2 or x = -3"} className="mb-2 w-full rounded border border-stone-300 px-2 py-1.5 font-mono text-sm" />
              <button disabled={busy || !lines.trim()} className="rounded-lg bg-stone-900 px-4 hover:bg-stone-700 py-2 text-sm font-semibold text-white disabled:opacity-40">{t("send", lang)}</button>
            </form>
          </section>
        </div>
      ) : (
        <>
          <button onClick={reset} className="mb-3 text-sm text-stone-500 underline">← {t("newProblem", session.lang)}</button>
          <Tutor session={session} imageSrc={imageSrc} busy={busy} onAction={doAction} onNew={reset} onTwin={goTwin} caption={caption} />
        </>
      )}
    </main>
  );
}
