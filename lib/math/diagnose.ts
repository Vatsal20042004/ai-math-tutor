/**
 * Misconception diagnosis by "bug injection": we take the student's LAST CORRECT line, apply known
 * bugs (flip a sign, expand (a+b)^2 wrongly, multiply only one term, ...) and see which buggy
 * version equals what the student actually wrote. The match names the misconception - no LLM guess.
 */
import type { Diagnosis, MisconceptionId } from "../types";
import { parseStep, varsOf, type Eq, type Node, type Parsed } from "./parse";
import { compareSets, solutionSet } from "./solve";
import { exprEqual, proportional } from "./check";
import { parse } from "mathjs";

const unwrap = (n: Node): Node => {
  while (n && n.type === "ParenthesisNode") n = n.content;
  return n;
};
const isOp = (n: Node, ...fns: string[]) => n?.type === "OperatorNode" && fns.includes(n.fn);

interface Mutant {
  bug: MisconceptionId;
  text: string;
  note: string;
}

/** flatten a +/- chain into signed terms */
function terms(n: Node, sign = 1): { sign: number; node: Node }[] {
  const u = unwrap(n);
  if (isOp(u, "add") && u.args.length === 2) return [...terms(u.args[0], sign), ...terms(u.args[1], sign)];
  if (isOp(u, "subtract") && u.args.length === 2) return [...terms(u.args[0], sign), ...terms(u.args[1], -sign)];
  return [{ sign, node: u }];
}
const join = (ts: { sign: number; node: Node }[]): string =>
  ts.length === 0 ? "0" : ts.map((t, i) => `${t.sign < 0 ? "-" : i ? "+" : ""} (${t.node.toString()})`).join(" ");

function constants(n: Node): number[] {
  const out: number[] = [];
  n.traverse((c: Node) => {
    if (c.type === "ConstantNode" && typeof c.value === "number" && Number.isInteger(c.value) && Math.abs(c.value) >= 2) out.push(Math.abs(c.value));
  });
  return out;
}

function nodeMutations(n: Node): { bug: MisconceptionId; str: string; note: string }[] {
  const out: { bug: MisconceptionId; str: string; note: string }[] = [];
  if (isOp(n, "add", "subtract") && n.args.length === 2) {
    const [a, b] = n.args.map((x: Node) => x.toString());
    out.push({ bug: "sign_error", str: `(${a}) ${n.fn === "add" ? "-" : "+"} (${b})`, note: "a plus/minus sign was flipped" });
  }
  if (isOp(n, "pow") && unwrap(n.args[1])?.type === "ConstantNode" && Number(unwrap(n.args[1]).value) === 2) {
    const base = unwrap(n.args[0]);
    if (isOp(base, "add", "subtract") && base.args.length === 2) {
      const [p, q] = base.args.map((x: Node) => x.toString());
      out.push({ bug: "square_of_sum", str: `(${p})^2 ${base.fn === "add" ? "+" : "-"} (${q})^2`, note: "(a±b)^2 was written as a^2±b^2 (middle term lost)" });
    }
  }
  if (isOp(n, "multiply") && n.args.length === 2) {
    for (const [k, s] of [[n.args[0], unwrap(n.args[1])], [n.args[1], unwrap(n.args[0])]]) {
      if (isOp(s, "add", "subtract") && s.args.length === 2) {
        const [p, q] = s.args.map((x: Node) => x.toString());
        const op = s.fn === "add" ? "+" : "-";
        out.push({ bug: "distribution", str: `(${k.toString()})*(${p}) ${op} (${q})`, note: "multiplier applied to the first term only" });
        out.push({ bug: "distribution", str: `(${p}) ${op} (${k.toString()})*(${q})`, note: "multiplier applied to the second term only" });
      }
    }
  }
  if (isOp(n, "divide") && n.args.length === 2) {
    const s = unwrap(n.args[0]);
    if (isOp(s, "add", "subtract") && s.args.length === 2) {
      const [p, q] = s.args.map((x: Node) => x.toString());
      const d = n.args[1].toString();
      const op = s.fn === "add" ? "+" : "-";
      out.push({ bug: "distribution", str: `(${p})/(${d}) ${op} (${q})`, note: "division applied to one term only" });
      out.push({ bug: "distribution", str: `(${p}) ${op} (${q})/(${d})`, note: "division applied to one term only" });
    }
  }
  return out;
}

function mutantsOfEq(eq: Eq): Mutant[] {
  const out: Mutant[] = [];
  let L: Node, R: Node;
  try {
    L = parse(eq.lhs);
    R = parse(eq.rhs);
  } catch {
    return out;
  }

  // transposition without changing the sign
  for (const [A, B] of [[L, R], [R, L]] as [Node, Node][]) {
    const ts = terms(A);
    if (ts.length < 2) continue;
    ts.forEach((t, i) => {
      const rest = ts.filter((_, j) => j !== i);
      const wrong = `${join(rest)} = (${B.toString()}) ${t.sign > 0 ? "+" : "-"} (${t.node.toString()})`;
      out.push({ bug: "transposition_sign", text: wrong, note: `moved "${t.node.toString()}" across "=" without changing its sign` });
    });
  }
  // node level bugs on each side
  for (const [side, other, which] of [[L, R, "l"], [R, L, "r"]] as [Node, Node, string][]) {
    const targets: Node[] = side.filter(() => true);
    for (const t of targets) {
      for (const m of nodeMutations(t)) {
        const replaced = side.transform((n: Node) => (n === t ? parse(m.str) : n));
        const text = which === "l" ? `${replaced.toString()} = ${other.toString()}` : `${other.toString()} = ${replaced.toString()}`;
        out.push({ bug: m.bug, text, note: m.note });
      }
    }
  }
  // operation applied to one side only
  const ks = [...new Set([...constants(L), ...constants(R)])];
  for (const k of ks) {
    const l = L.toString(), r = R.toString();
    for (const [t, note] of [
      [`(${l})/${k} = ${r}`, `divided only the left side by ${k}`],
      [`(${l})*${k} = ${r}`, `multiplied only the left side by ${k}`],
      [`${l} = (${r})/${k}`, `divided only the right side by ${k}`],
      [`${l} = (${r})*${k}`, `multiplied only the right side by ${k}`],
      [`(${l}) + ${k} = ${r}`, `added ${k} to the left side only`],
      [`(${l}) - ${k} = ${r}`, `subtracted ${k} from the left side only`],
      [`${l} = (${r}) + ${k}`, `added ${k} to the right side only`],
      [`${l} = (${r}) - ${k}`, `subtracted ${k} from the right side only`],
    ] as [string, string][]) {
      out.push({ bug: "one_side_only", text: t, note });
    }
  }
  return out;
}

function sameMeaning(a: Parsed, b: Parsed): boolean {
  if (a.kind !== "eqs" || b.kind !== "eqs") return false;
  if (a.pieces.length === 1 && b.pieces.length === 1 && proportional(a.pieces[0], b.pieces[0])) return true;
  const sa = solutionSet(a), sb = solutionSet(b);
  if (sa.kind === "unknown" || sb.kind === "unknown") return false;
  if (sa.kind === "none" && sb.kind === "none") return false; // empty sets match anything; too weak
  return compareSets(sa, sb) === "equal";
}

function d(id: MisconceptionId, confidence: Diagnosis["confidence"], stepIndex: number, evidence: string): Diagnosis {
  return { misconceptionId: id, confidence, stepIndex, evidence };
}

export function diagnose(prev: Parsed, cur: Parsed, stepIndex: number, relation?: string): Diagnosis {
  // expression chains (simplify / prove)
  if (prev.kind === "expr" && cur.kind === "expr") {
    let hit: Diagnosis | null = null;
    prev.node.filter(() => true).some((t: Node) =>
      nodeMutations(t).some((m) => {
        const replaced = prev.node.transform((n: Node) => (n === t ? parse(m.str) : n));
        if (exprEqual(replaced, cur.node, prev.vars, cur.vars) && exprEqual(prev.node, cur.node, prev.vars, cur.vars) === false) {
          hit = d(m.bug, "high", stepIndex, m.note);
          return true;
        }
        return false;
      }),
    );
    return hit ?? d("calculation_slip", "low", stepIndex, "value changed between lines; no known bug matched");
  }
  if (prev.kind !== "eqs" || cur.kind !== "eqs") return d("unknown", "low", stepIndex, "lines are different kinds of statement");

  const sa = solutionSet(prev);
  const sb = solutionSet(cur);

  if (relation === "superset") return d("lost_solution", "high", stepIndex, "a valid solution disappeared between lines (e.g. cancelled a common factor)");

  // zero-product property used when the other side is not zero
  if (prev.pieces.length === 1) {
    const eq = prev.pieces[0];
    try {
      const L = unwrap(parse(eq.lhs)), R = unwrap(parse(eq.rhs));
      for (const [prod, other] of [[L, R], [R, L]] as [Node, Node][]) {
        if (isOp(prod, "multiply") && prod.args.length === 2 && prod.args.every((f: Node) => varsOf(f).length > 0) && other.type === "ConstantNode" && Number(other.value) !== 0) {
          const text = `${prod.args[0].toString()} = ${other.toString()} or ${prod.args[1].toString()} = ${other.toString()}`;
          const m = parseStep(text);
          if (m.kind === "eqs" && sameMeaning(m, cur)) return d("zero_product_nonzero", "high", stepIndex, "set each factor equal to a non-zero number");
        }
      }
    } catch {
      /* fall through */
    }
  }

  // a root came out with the wrong sign
  if (sa.complexRoots && sb.complexRoots && sa.complexRoots.length === sb.complexRoots.length) {
    const near = (p: [number, number], q: [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3;
    const onlyB = sb.complexRoots.filter((z) => !sa.complexRoots!.some((w) => near(w, z)));
    const onlyA = sa.complexRoots.filter((z) => !sb.complexRoots!.some((w) => near(w, z)));
    if (onlyA.length === 1 && onlyB.length === 1 && near([-onlyA[0][0], -onlyA[0][1]], onlyB[0])) {
      let product = false;
      try {
        const u = unwrap(parse(prev.pieces[0].lhs));
        product = prev.pieces.length === 1 && isOp(u, "multiply");
      } catch { /* ignore */ }
      return product
        ? d("factor_root_sign", "high", stepIndex, "root of a factor read off with the wrong sign")
        : d("sign_error", "high", stepIndex, "a root has the wrong sign");
    }
  }

  // bug injection on the last correct line
  if (prev.pieces.length === 1) {
    for (const m of mutantsOfEq(prev.pieces[0])) {
      const mp = parseStep(m.text);
      if (mp.kind !== "eqs") continue;
      if (sameMeaning(prev, mp)) continue; // not actually a change
      if (sameMeaning(mp, cur)) return d(m.bug, m.bug === "one_side_only" ? "medium" : "high", stepIndex, m.note);
    }
  }

  const sameVars = cur.vars.every((v) => prev.vars.includes(v));
  return sameVars
    ? d("calculation_slip", sa.kind === "finite" && sb.kind === "finite" ? "medium" : "low", stepIndex, "no known bug pattern matched; likely an arithmetic slip")
    : d("unknown", "low", stepIndex, "no known bug pattern matched");
}
