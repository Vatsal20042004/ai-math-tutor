/** Voice helpers (client-safe, no deps). Turns what a student SAYS into the maths syntax the checker reads. */
import type { Lang } from "./types";

export const SPEECH_LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };

const NUM: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", thirteen: "13", fourteen: "14", fifteen: "15", sixteen: "16", seventeen: "17", eighteen: "18", nineteen: "19", twenty: "20",
};

const RULES: [RegExp, string][] = [
  [/\b(?:is equal to|equal to|equals|equal)\b|बराबर|ಸಮ/g, " = "],
  [/\b(?:plus|add)\b|जमा|प्लस|ಕೂಡಿಸು/g, " + "],
  [/\b(?:minus|negative|subtract)\b|घटा|माइनस|ಕಳೆ/g, " - "],
  [/\b(?:multiplied by|times|into)\b|गुणा|ಗುಣಿಸು/g, " * "],
  [/\b(?:divided by|over)\b|भाग|ಭಾಗಿಸು/g, " / "],
  [/\b(?:open|left) (?:bracket|parenthesis)\b/g, " ( "],
  [/\b(?:close|right) (?:bracket|parenthesis)\b/g, " ) "],
  [/\b(?:to the power of|to the power|power) /g, "^"],
  [/\s+(?:squared|square)\b/g, "^2"],
  [/\s+cubed\b/g, "^3"],
  [/(\d)\s+point\s+(\d)/g, "$1.$2"],
  [/\bsquare root of\s+(\w+)/g, "sqrt($1)"],
  [/\bयाँ?\b|\bया\b/g, " or "],
];

export function spokenToMath(raw: string): string {
  let s = " " + raw.toLowerCase().replace(/[−–]/g, "-") + " ";
  for (const [re, rep] of RULES) s = s.replace(re, rep);
  s = s.replace(/\b[a-z]+\b/g, (w) => NUM[w] ?? w);
  // "x 2" after a squared rule etc.: tidy spaces around operators and collapse the rest
  s = s.replace(/\s*\^\s*/g, "^").replace(/\s+/g, " ").trim();
  return s;
}
