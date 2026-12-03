"use client";
import { useState } from "react";
import type { Session } from "@/lib/types";
import { pretty } from "@/lib/math/pretty";

/**
 * The student's own notebook with a teacher's-pen overlay: green tick on lines that hold,
 * a pulsing red ring on the line where thinking broke. Props only - embeddable in any Seekho page.
 */
export function Notebook({ session, imageSrc, onEdit, readRightLabel }: { session: Session; imageSrc?: string; onEdit: (i: number, text: string) => void; readRightLabel: string }) {
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const broken = session.verification.breakIndex;
  const checks = session.verification.checks;

  return (
    <div className="space-y-3">
      {imageSrc && (
        <div className="relative overflow-hidden rounded-xl border border-stone-300 bg-white shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageSrc} alt="Student notebook page with the working" width={1000} height={560} className="block h-auto w-full" />
          {session.steps.map((st, i) => {
            if (!st.bbox) return null;
            const isBroken = broken === i;
            const ok = checks[i]?.ok === true;
            if (!isBroken && !ok) return null;
            return (
              <div
                key={st.id}
                className={`absolute rounded-lg border-2 ${isBroken ? "pulse-ring border-red-600 bg-red-500/10" : "border-emerald-500/60"}`}
                style={{ left: `${st.bbox.x * 100 - 1}%`, top: `${st.bbox.y * 100}%`, width: `${st.bbox.w * 100 + 2}%`, height: `${st.bbox.h * 100}%` }}
                title={isBroken ? "Look here" : "This line holds"}
              >
                <span className={`absolute -right-2 -top-3 grid h-6 w-6 place-items-center rounded-full text-xs font-bold text-white ${isBroken ? "bg-red-600" : "bg-emerald-600"}`}>{isBroken ? "?" : "✓"}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-xl border border-stone-300 bg-white p-3">
        <p className="mb-2 text-xs text-stone-500">{readRightLabel}</p>
        <ol className="space-y-1.5">
          {session.steps.map((st, i) => {
            const c = checks[i];
            const isBroken = broken === i;
            return (
              <li key={st.id} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 font-mono text-[15px] ${isBroken ? "bg-red-50 ring-1 ring-red-300" : ""}`}>
                <span className="w-5 text-right text-xs text-stone-400">{i + 1}</span>
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${isBroken ? "bg-red-500" : c?.ok === true ? "bg-emerald-500" : "bg-stone-300"}`} />
                {editing === i ? (
                  <form className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); onEdit(i, draft); setEditing(null); }}>
                    <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} className="flex-1 rounded border border-stone-300 px-2 py-1" />
                    <button className="rounded bg-stone-800 px-2 text-sm text-white">OK</button>
                  </form>
                ) : (
                  <>
                    <span className="flex-1">{pretty(st.text)}</span>
                    <button type="button" aria-label={`Edit line ${i + 1}`} onClick={() => { setEditing(i); setDraft(st.text); }} className="text-stone-400 hover:text-stone-800">✎</button>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
