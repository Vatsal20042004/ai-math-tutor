"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang, Session } from "@/lib/types";
import { CONTENT } from "@/lib/tutor/content";
import { counts, record, summarise } from "@/lib/journal";

const TXT = {
  title: { en: "Session report", hi: "सत्र रिपोर्ट", kn: "ಅವಧಿ ವರದಿ" },
  slip: { en: "Where it bent", hi: "कहाँ मुड़ा", kn: "ಎಲ್ಲಿ ತಿರುಗಿತು" },
  none: { en: "No slips - clean working!", hi: "कोई गलती नहीं - बढ़िया काम!", kn: "ತಪ್ಪಿಲ್ಲ - ಅದ್ಭುತ!" },
  hints: { en: "Hints used", hi: "हिंट इस्तेमाल", kn: "ಬಳಸಿದ ಸುಳಿವು" },
  tries: { en: "Wrong tries", hi: "गलत प्रयास", kn: "ತಪ್ಪು ಪ್ರಯತ್ನ" },
  repeat: { en: "Seen before on this device", hi: "इस डिवाइस पर पहले भी दिखा", kn: "ಈ ಸಾಧನದಲ್ಲಿ ಮೊದಲೂ ಕಂಡಿದೆ" },
  times: { en: "times", hi: "बार", kn: "ಬಾರಿ" },
  private: { en: "Saved only on your device.", hi: "सिर्फ़ आपके डिवाइस पर सहेजा गया।", kn: "ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲಾಗಿದೆ." },
} as const;
const T = (k: keyof typeof TXT, l: Lang) => TXT[k][l];

export function Summary({ session: s, save }: { session: Session; save: boolean }) {
  const sm = summarise(s);
  const done = useRef(false);
  const [seen, setSeen] = useState<Record<string, number>>({});
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const all = save ? record(s) : [];
    setSeen(Object.fromEntries(counts(all)));
  }, [s, save]);
  return (
    <div className="pop rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-sm">
      <div className="mb-2 flex items-center gap-2 font-semibold text-emerald-900"><span aria-hidden="true">📋</span>{T("title", s.lang)}</div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-white p-2 ring-1 ring-emerald-100"><dd className="tnum text-xl font-bold">{sm.hints}</dd><dt className="text-[11px] text-stone-500">{T("hints", s.lang)}</dt></div>
        <div className="rounded-lg bg-white p-2 ring-1 ring-emerald-100"><dd className="tnum text-xl font-bold">{sm.wrongFixes}</dd><dt className="text-[11px] text-stone-500">{T("tries", s.lang)}</dt></div>
        <div className="rounded-lg bg-white p-2 ring-1 ring-emerald-100"><dd className="tnum text-xl font-bold">{sm.stuck}</dd><dt className="text-[11px] text-stone-500">😕</dt></div>
      </dl>
      <p className="mt-2 text-stone-700">
        <b>{T("slip", s.lang)}: </b>
        {sm.ids.length ? sm.ids.map((id) => CONTENT[id].name[s.lang]).join(", ") : T("none", s.lang)}
      </p>
      {sm.ids.map((id) => (seen[id] ?? 0) > 1 ? <p key={id} className="mt-1 text-amber-800">🔁 {T("repeat", s.lang)}: {seen[id]} {T("times", s.lang)}</p> : null)}
      {save && <p className="mt-1 text-[11px] text-stone-500">{T("private", s.lang)}</p>}
    </div>
  );
}
