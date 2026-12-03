"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/types";
import { CONTENT } from "@/lib/tutor/content";
import { clear, counts, load } from "@/lib/journal";

const H = { en: "Your mistake journal", hi: "आपकी गलतियों की डायरी", kn: "ನಿಮ್ಮ ತಪ್ಪುಗಳ ಡೈರಿ" } as const;
const S = { en: "Patterns I keep seeing in your working - only on this device.", hi: "आपके काम में बार-बार दिखने वाले पैटर्न - सिर्फ़ इसी डिवाइस पर।", kn: "ನಿಮ್ಮ ಕೆಲಸದಲ್ಲಿ ಮತ್ತೆ ಮತ್ತೆ ಕಾಣುವ ಮಾದರಿಗಳು - ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ." } as const;
const C = { en: "Clear", hi: "मिटाएँ", kn: "ಅಳಿಸಿ" } as const;

export function Journal({ lang }: { lang: Lang }) {
  const [rows, setRows] = useState<ReturnType<typeof counts>>([]);
  useEffect(() => { setRows(counts(load())); }, []);
  if (!rows.length) return null;
  const max = rows[0][1];
  return (
    <section aria-label={H[lang]} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="mb-1 flex items-center gap-2"><h2 className="mr-auto font-bold">📓 {H[lang]}</h2><button onClick={() => { clear(); setRows([]); }} className="text-xs text-stone-500 underline">{C[lang]}</button></div>
      <p className="mb-3 text-sm text-stone-600">{S[lang]}</p>
      <ul className="space-y-2">
        {rows.slice(0, 5).map(([id, n]) => (
          <li key={id} className="text-sm">
            <div className="flex justify-between"><span>{CONTENT[id].name[lang]}</span><span className="tnum text-stone-500">×{n}</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-stone-100"><div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${(n / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
