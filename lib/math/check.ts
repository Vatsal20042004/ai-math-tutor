/**
 * Step-to-step verifier. The vision model only TRANSCRIBES; whether a line is right is decided here,
 * deterministically, so a hallucinating model can never accuse a correct student of a mistake.
 */
import type { Step, StepCheck, TaskType, Verification } from "../types";
import { parseStep, type Eq, type Parsed, type Node } from "./parse";
import { compareSets, evalNode, samplePoints, satisfies, solutionSet, type Pt, type Relation } from "./solve";
import { diagnose } from "./diagnose";

export interface StepResult {
  ok: boolean | null;
  method: string;
  relation?: Relation;
}

export function proportional(a: Eq, b: Eq): boolean {
  if (a.vars.join() !== b.vars.join()) return false;
  const pts = samplePoints(a.vars, 16);
  let ratio: number | null = null;
  let n = 0;
  for (const pt of pts) {
    const fa = evalNode(a.fNode, pt);
    const fb = evalNode(b.fNode, pt);
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) continue;
    if (Math.abs(fb) < 1e-9) {
      if (Math.abs(fa) > 1e-6) return false;
      continue;
    }
    const r = fa / fb;
    if (ratio === null) ratio = r;
    else if (Math.abs(r - ratio) > 1e-6 * (1 + Math.abs(ratio))) return false;
    n++;
  }
  return n >= 4 && ratio !== null && Math.abs(ratio) > 1e-9;
}

export function exprEqual(a: Node, b: Node, va: string[], vb: string[]): boolean | null {
  const vars = [...new Set([...va, ...vb])].sort();
  const pts = samplePoints(vars, 16);
  let n = 0;
  for (const pt of pts) {
    const x = evalNode(a, pt);
    const y = evalNode(b, pt);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (Math.abs(x - y) > 1e-6 * (1 + Math.abs(x))) return false;
    n++;
  }
  return n >= 4 ? true : null;
}

export function truthPoints(problemEquation?: string): Pt[] | null {
  if (!problemEquation) return null;
  const p = parseStep(problemEquation);
  if (p.kind !== "eqs") return null;
  const s = solutionSet(p);
  return s.kind === "finite" && s.pts.length ? s.pts : null;
}

export function checkStep(prev: Parsed | null, cur: Parsed, truth: Pt[] | null): StepResult {
  if (cur.kind === "bad") return { ok: null, method: "could not read this line" };
  if (!prev || prev.kind === "bad") return { ok: null, method: "no earlier line to compare with" };

  if (prev.kind === "expr" && cur.kind === "expr") {
    const eq = exprEqual(prev.node, cur.node, prev.vars, cur.vars);
    return eq === null
      ? { ok: null, method: "expression could not be sampled" }
      : { ok: eq, method: eq ? "same value at 16 sample points" : "value changed between lines" };
  }
  if (prev.kind !== "eqs" || cur.kind !== "eqs") return { ok: null, method: "lines are different kinds of statement" };

  if (prev.pieces.length === 1 && cur.pieces.length === 1 && proportional(prev.pieces[0], cur.pieces[0])) {
    return { ok: true, method: "same equation (rearranged or scaled)", relation: "equal" };
  }

  const sa = solutionSet(prev);
  const sb = solutionSet(cur);
  if (sa.kind !== "unknown" && sb.kind !== "unknown") {
    if (sa.vars.join() === sb.vars.join()) {
      const rel = compareSets(sa, sb);
      if (rel === "equal") return { ok: true, method: "same solution set", relation: rel };
      if (rel !== "unknown") return { ok: false, method: `solution set changed (${rel})`, relation: rel };
    } else if (cur.vars.every((v) => prev.vars.includes(v)) && sa.kind === "finite" && sa.pts.length) {
      const all = sa.pts.every((p) => satisfies(cur, p) === true);
      return { ok: all, method: all ? "follows from the previous line" : "does not follow from the previous line", relation: all ? "equal" : "different" };
    }
  }
  if (truth && truth.length && cur.vars.every((v) => v in truth[0])) {
    const all = truth.every((p) => satisfies(cur, p) === true);
    const any = truth.some((p) => satisfies(cur, p) === true);
    if (cur.mode === "or" ? any : all) return { ok: true, method: "consistent with the true solution", relation: "equal" };
    return { ok: false, method: "contradicts the true solution", relation: "different" };
  }
  return { ok: null, method: "could not be verified" };
}

function sameKnownSolution(last: Parsed, truth: Pt[] | null): boolean {
  if (last.kind !== "eqs" || !truth) return false;
  const s = solutionSet(last);
  if (s.kind !== "finite" || s.vars.join() !== Object.keys(truth[0]).sort().join()) return false;
  const near = (p: Pt, q: Pt) => s.vars.every((v) => Math.abs(p[v] - q[v]) < 1e-3);
  return s.pts.length === truth.length && truth.every((t) => s.pts.some((p) => near(p, t)));
}

export function verify(problemEquation: string | undefined, taskType: TaskType, steps: Step[]): Verification {
  const checks: StepCheck[] = [];
  let seed: Parsed | null = null;
  let proveTarget: Parsed | null = null;
  let truth: Pt[] | null = null;

  if (problemEquation) {
    if (taskType === "prove" && problemEquation.includes("=")) {
      const [l, r] = problemEquation.split("=");
      seed = parseStep(l);
      proveTarget = parseStep(r);
    } else {
      seed = parseStep(problemEquation);
      if (taskType === "solve") truth = truthPoints(problemEquation);
    }
  }

  let prev: Parsed | null = seed;
  let last: Parsed | null = null;
  for (let i = 0; i < steps.length; i++) {
    const cur = parseStep(steps[i].text);
    const res = checkStep(prev, cur, truth);
    checks.push({ index: i, ok: res.ok, method: res.method });
    if (res.ok === false && prev) {
      const diagnosis = diagnose(prev, cur, i, res.relation);
      return { status: "broken", breakIndex: i, checks, diagnosis };
    }
    if (cur.kind !== "bad") prev = cur;
    last = cur;
  }

  if (last) {
    if (taskType === "prove" && proveTarget && last.kind === "expr" && proveTarget.kind === "expr") {
      if (exprEqual(last.node, proveTarget.node, last.vars, proveTarget.vars) === true) return { status: "solved", checks };
    }
    if (taskType === "solve" && sameKnownSolution(last, truth)) return { status: "solved", checks };
  }
  return { status: "valid_so_far", checks };
}
