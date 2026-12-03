/**
 * Parsing of student maths (plain text, mathjs-style) into a small structure the checker understands.
 * Works on: expressions, equations, "x = 2 or x = 3", and linear systems "2x + y = 7; x - y = 2".
 */
import { parse } from "mathjs";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Node = any;

const CONSTANTS = new Set(["pi", "e", "i", "tau", "Infinity", "NaN", "true", "false", "phi"]);

export function normalize(raw: string): string {
  return raw
    .replace(/[−–—]/g, "-")
    .replace(/[×·✕]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/√\s*\(/g, "sqrt(")
    .replace(/√\s*([0-9a-zA-Z.]+)/g, "sqrt($1)")
    .replace(/π/g, "pi")
    .replace(/θ/g, "t")
    .replace(/\\left|\\right/g, "")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)")
    .replace(/[{}]/g, (m) => (m === "{" ? "(" : ")"))
    .replace(/\\/g, "")
    .replace(/[.。]\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface Eq {
  lhs: string;
  rhs: string;
  /** lhs - rhs, as text */
  f: string;
  fNode: Node;
  vars: string[];
}

export type Parsed =
  | { kind: "expr"; text: string; node: Node; vars: string[] }
  | { kind: "eqs"; mode: "or" | "and"; pieces: Eq[]; vars: string[]; text: string }
  | { kind: "bad"; reason: string; text: string };

export function varsOf(node: Node): string[] {
  const out = new Set<string>();
  node.traverse((n: Node, path: string, parent: Node) => {
    if (n.type === "SymbolNode" && !(parent?.type === "FunctionNode" && path === "fn")) {
      if (!CONSTANTS.has(n.name)) out.add(n.name);
    }
  });
  return [...out].sort();
}

function tryParse(text: string): Node | null {
  try {
    return parse(text);
  } catch {
    return null;
  }
}

function makeEq(piece: string): Eq | null {
  const parts = piece.split("=");
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return null;
  const [lhs, rhs] = parts.map((p) => p.trim());
  const f = `(${lhs}) - (${rhs})`;
  const fNode = tryParse(f);
  if (!fNode || !tryParse(lhs) || !tryParse(rhs)) return null;
  return { lhs, rhs, f, fNode, vars: varsOf(fNode) };
}

/** "x = ±3" -> ["x = 3", "x = -3"] */
function expandPlusMinus(piece: string): string[] {
  if (!piece.includes("±")) return [piece];
  return [piece.replace("±", "+"), piece.replace("±", "-")];
}

export function parseStep(raw: string): Parsed {
  const text = normalize(raw);
  if (!text) return { kind: "bad", reason: "empty", text };

  if (!text.includes("=")) {
    const node = tryParse(text);
    if (!node) return { kind: "bad", reason: "unparseable expression", text };
    return { kind: "expr", text, node, vars: varsOf(node) };
  }

  let mode: "or" | "and" = "and";
  let rawPieces: string[];
  if (/\bor\b/i.test(text)) {
    mode = "or";
    rawPieces = text.split(/\bor\b/i);
  } else {
    rawPieces = text.split(/;|\band\b|,|\n/i);
  }
  rawPieces = rawPieces.flatMap(expandPlusMinus).map((p) => p.trim()).filter(Boolean);

  // "x = 2 or 3"  -> inherit the variable for bare numbers
  const pieces: Eq[] = [];
  let lastVar: string | null = null;
  for (const p of rawPieces) {
    let s = p;
    if (!s.includes("=")) {
      if (!lastVar) return { kind: "bad", reason: "piece without '='", text };
      s = `${lastVar} = ${s}`;
    }
    const eq = makeEq(s);
    if (!eq) return { kind: "bad", reason: "not an equation", text };
    if (/^[a-zA-Z]$/.test(eq.lhs.trim())) lastVar = eq.lhs.trim();
    pieces.push(eq);
  }
  if (pieces.length === 0) return { kind: "bad", reason: "no equation", text };

  const allVars = [...new Set(pieces.flatMap((p) => p.vars))].sort();
  // x = 2, x = 3  (same single variable) means alternatives, not a system
  if (mode === "and" && pieces.length > 1) {
    const sameSingle = pieces.every((p) => p.vars.length === 1 && p.vars[0] === pieces[0].vars[0]);
    if (sameSingle) mode = "or";
  }
  return { kind: "eqs", mode, pieces, vars: allVars, text };
}
