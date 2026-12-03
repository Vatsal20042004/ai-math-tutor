/**
 * Answer-leak guard. Every tutor message passes through this before it is shown.
 * It rejects text that states the final value of the unknown ("x = 3") or says "the answer is".
 * (Hint text is deterministic content, so this is a safety net that is also property-tested.)
 */
import type { Pt } from "../math/solve";

const squash = (s: string) =>
  s.toLowerCase().replace(/[−–—]/g, "-").replace(/\s*=\s*/g, "=").replace(/=\s*-\s*/g, "=-").replace(/\s+/g, " ");

const fmt = (n: number): string[] => {
  const out = new Set<string>([String(Math.round(n * 10000) / 10000)]);
  if (Number.isInteger(n)) out.add(n.toFixed(0));
  return [...out];
};

export function leaks(text: string, truth: Pt[] | null): boolean {
  const t = squash(text);
  if (/the answer is|उत्तर है/.test(t) && /\d/.test(t)) return true;
  if (!truth) return false;
  for (const pt of truth) {
    for (const [v, val] of Object.entries(pt)) {
      for (const f of fmt(val)) {
        const esc = f.replace(/[-.]/g, (c) => "\\" + c);
        // "x=3" but not "3x=30" / "x=3.5" (word boundaries so ordinary arithmetic is not flagged)
        if (new RegExp("(?<![a-z0-9])" + v + "=\\(?" + esc + "\\)?(?![0-9.])").test(t)) return true;
      }
    }
  }
  return false;
}
