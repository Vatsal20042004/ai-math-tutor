"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/types";
import { SPEECH_LOCALE } from "@/lib/voice";

/* eslint-disable @typescript-eslint/no-explicit-any */
const getSR = (): any => (typeof window === "undefined" ? null : (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

/** Hold-to-think mic: tap to start, tap again to stop. Interim text streams into the input. */
export function MicButton({ lang, onText, disabled, label }: { lang: Lang; onText: (text: string, final: boolean) => void; disabled?: boolean; label: string }) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [err, setErr] = useState<string>();
  const rec = useRef<any>(null);

  useEffect(() => setSupported(!!getSR()), []);
  useEffect(() => () => rec.current?.abort?.(), []);

  const toggle = useCallback(() => {
    if (listening) { rec.current?.stop(); return; }
    const SR = getSR();
    if (!SR) return;
    setErr(undefined);
    const r = new SR();
    r.lang = SPEECH_LOCALE[lang];
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    r.onresult = (e: any) => {
      let text = "";
      let final = false;
      for (let i = e.resultIndex; i < e.results.length; i++) { text += e.results[i][0].transcript; if (e.results[i].isFinal) final = true; }
      onText(text.trim(), final);
    };
    r.onerror = (e: any) => setErr(e.error === "not-allowed" ? "Microphone is blocked. Allow it in the address bar." : e.error === "no-speech" ? "Didn't hear anything - try again." : "Voice needs Chrome or Edge with internet.");
    r.onend = () => setListening(false);
    rec.current = r;
    try { r.start(); setListening(true); } catch { setListening(false); }
  }, [lang, listening, onText]);

  if (!supported) return null;
  return (
    <span className="relative">
      <button type="button" onClick={toggle} disabled={disabled} aria-pressed={listening} aria-label={label}
        className={`grid h-full w-11 place-items-center rounded-lg border ${listening ? "pulse-ring border-red-500 bg-red-50 text-red-600" : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"}`}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
      </button>
      <span role="status" aria-live="polite" className="absolute bottom-full right-0 mb-1 w-56 text-right text-xs text-red-700">{err}</span>
    </span>
  );
}

/** Read tutor messages aloud in the student's language (Web Speech synthesis). */
export function useSpeak(lang: Lang, enabled: boolean) {
  return useCallback((text: string) => {
    if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[→✓]/g, " ").replace(/−/g, " minus "));
    u.lang = SPEECH_LOCALE[lang];
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }, [lang, enabled]);
}
