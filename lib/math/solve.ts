/**
 * Numeric-symbolic solution sets. No LLM involved: this is the "ground truth" layer.
 *  - single-variable polynomial equations (deg <= 6): all complex roots via Durand-Kerner
 *  - other single-variable equations: real roots by sign-change scan
 *  - 2-variable linear systems: Cramer's rule
 */
import { lusolve } from "mathjs";
import type { Node, Parsed } from "./parse";

export type Pt = Record<string, number>;
type C = [number, number];

export interface SolSet {
  kind: "finite" | "all" | "none" | "unknown";
  vars: string[];
  /** real solution points */
  pts: Pt[];
  /** complex roots (single-variable polynomials only) */
  complexRoots?: C[];
}

const TOL = 1e-3;
const compiled = new Map<string, { evaluate: (s: Pt) => unknown }>();

export function evalNode(node: Node, scope: Pt): number {
  const key = node.toString();
  let c = compiled.get(key);
  if (!c) {
    c = node.compile() as { evaluate: (s: Pt) => unknown };
    compiled.set(key, c);
  }
  try {
    const v = c.evaluate({ ...scope });
    if (typeof v === "number") return v;
    if (v && typeof v === "object" && "re" in (v as object)) {
      const z = v as { re: number; im: number };
      return Math.abs(z.im) < 1e-9 ? z.re : NaN;
    }
    return NaN;
  } catch {
    return NaN;
  }
}

/** deterministic sample points so results are reproducible */
export function samplePoints(vars: string[], n = 14): Pt[] {
  let seed = 123456789;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p: Pt = {};
    for (const v of vars) p[v] = Math.round((rnd() * 5.8 - 2.9) * 1000) / 1000 + 0.013;
    pts.push(p);
  }
  return pts;
}

/* ---------- polynomial machinery ---------- */

function polyFit(f: (x: number) => number): number[] | null {
  for (let d = 0; d <= 6; d++) {
    const xs = Array.from({ length: d + 1 }, (_, k) => 0.13 + k * 0.5);
    const ys = xs.map(f);
    if (ys.some((y) => !Number.isFinite(y))) continue;
    let coeffs: number[];
    try {
      const A = xs.map((x) => Array.from({ length: d + 1 }, (_, p) => x ** p));
      const sol = lusolve(A, ys) as unknown as number[][];
      coeffs = sol.map((r) => r[0]);
    } catch {
      continue;
    }
    const checks = [-1.7, 2.3, 0.77, -3.1, 4.4];
    const ok = checks.every((x) => {
      const y = f(x);
      const yh = coeffs.reduce((s, c, p) => s + c * x ** p, 0);
      return Number.isFinite(y) && Math.abs(y - yh) <= 1e-7 * (1 + Math.abs(y));
    });
    if (ok) return coeffs.map((c) => (Math.abs(c) < 1e-9 ? 0 : c));
  }
  return null;
}

const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
function cdiv(a: C, b: C): C {
  const d = b[0] * b[0] + b[1] * b[1] || 1e-300;
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
}

function durandKerner(c: number[]): C[] {
  const n = c.length - 1;
  const a = c.map((v) => v / c[n]);
  const P = (z: C): C => {
    let r: C = [1, 0];
    for (let k = n - 1; k >= 0; k--) {
      r = cmul(r, z);
      r = [r[0] + a[k], r[1]];
    }
    return r;
  };
  let roots: C[] = Array.from({ length: n }, (_, k) => {
    let z: C = [1, 0];
    for (let i = 0; i < k; i++) z = cmul(z, [0.4, 0.9]);
    return z;
  });
  for (let it = 0; it < 3000; it++) {
    let delta = 0;
    roots = roots.map((z, i) => {
      let den: C = [1, 0];
      roots.forEach((w, j) => {
        if (j !== i) den = cmul(den, csub(z, w));
      });
      const step = cdiv(P(z), den);
      delta = Math.max(delta, Math.hypot(step[0], step[1]));
      return csub(z, step);
    });
    if (delta < 1e-13) break;
  }
  return roots.map(([re, im]) => [re, Math.abs(im) < 1e-5 ? 0 : im] as C);
}

function dedupe(cs: C[]): C[] {
  const out: C[] = [];
  for (const z of cs) {
    if (!out.some((w) => Math.hypot(w[0] - z[0], w[1] - z[1]) < TOL)) out.push(z);
  }
  return out;
}

function scanRoots(f: (x: number) => number): number[] {
  const roots: number[] = [];
  const lo = -50, hi = 50, h = 0.02;
  let px = lo, py = f(lo);
  for (let x = lo + h; x <= hi; x += h) {
    const y = f(x);
    if (Number.isFinite(py) && Number.isFinite(y) && py * y <= 0) {
      let a = px, b = x;
      for (let i = 0; i < 60; i++) {
        const m = (a + b) / 2;
        if (f(a) * f(m) <= 0) b = m;
        else a = m;
      }
      const r = (a + b) / 2;
      if (Math.abs(f(r)) < 1e-5 && !roots.some((q) => Math.abs(q - r) < 1e-3)) roots.push(r);
    }
    px = x;
    py = y;
  }
  return roots.sort((p, q) => p - q);
}

export function singleVarSet(fNode: Node, v: string): SolSet {
  const f = (x: number) => evalNode(fNode, { [v]: x });
  const coeffs = polyFit(f);
  if (coeffs) {
    let d = coeffs.length - 1;
    while (d > 0 && coeffs[d] === 0) d--;
    if (d === 0) {
      return Math.abs(coeffs[0]) < 1e-9
        ? { kind: "all", vars: [v], pts: [] }
        : { kind: "none", vars: [v], pts: [], complexRoots: [] };
    }
    const roots = dedupe(durandKerner(coeffs.slice(0, d + 1)));
    const real = roots.filter((r) => r[1] === 0).map((r) => ({ [v]: r[0] }));
    return { kind: "finite", vars: [v], pts: real, complexRoots: roots };
  }
  const rs = scanRoots(f);
  return { kind: "finite", vars: [v], pts: rs.map((r) => ({ [v]: r })) };
}

function linear2(fNode: Node, vs: [string, string]): [number, number, number] | null {
  const f = (x: number, y: number) => evalNode(fNode, { [vs[0]]: x, [vs[1]]: y });
  const c = f(0, 0);
  const a = f(1, 0) - c;
  const b = f(0, 1) - c;
  if (![a, b, c].every(Number.isFinite)) return null;
  for (const [x, y] of [[2.3, -1.4], [-0.7, 3.1], [1.9, 2.2]]) {
    if (Math.abs(f(x, y) - (a * x + b * y + c)) > 1e-7 * (1 + Math.abs(a * x + b * y + c))) return null;
  }
  return [a, b, c];
}

function unionSets(sets: SolSet[], v: string): SolSet {
  if (sets.some((s) => s.kind === "unknown")) return { kind: "unknown", vars: [v], pts: [] };
  if (sets.some((s) => s.kind === "all")) return { kind: "all", vars: [v], pts: [] };
  const complexRoots = sets.every((s) => s.complexRoots) ? dedupe(sets.flatMap((s) => s.complexRoots!)) : undefined;
  const pts: Pt[] = [];
  for (const s of sets) for (const p of s.pts) if (!pts.some((q) => Math.abs(q[v] - p[v]) < TOL)) pts.push(p);
  if (pts.length === 0 && (!complexRoots || complexRoots.length === 0)) return { kind: "none", vars: [v], pts: [], complexRoots };
  return { kind: "finite", vars: [v], pts, complexRoots };
}

export function solutionSet(p: Parsed): SolSet {
  if (p.kind !== "eqs") return { kind: "unknown", vars: [], pts: [] };
  if (p.vars.length === 0) {
    const truthy = p.pieces.some((q) => Math.abs(evalNode(q.fNode, {})) < 1e-9);
    return { kind: truthy ? "all" : "none", vars: [], pts: [] };
  }
  if (p.vars.length === 1) {
    const v = p.vars[0];
    return unionSets(p.pieces.map((q) => singleVarSet(q.fNode, v)), v);
  }
  if (p.vars.length === 2 && p.mode === "and" && p.pieces.length === 2) {
    const vs = p.vars as [string, string];
    const l1 = linear2(p.pieces[0].fNode, vs);
    const l2 = linear2(p.pieces[1].fNode, vs);
    if (!l1 || !l2) return { kind: "unknown", vars: vs, pts: [] };
    const det = l1[0] * l2[1] - l1[1] * l2[0];
    if (Math.abs(det) < 1e-9) return { kind: "unknown", vars: vs, pts: [] };
    const x = (-l1[2] * l2[1] + l1[1] * l2[2]) / det;
    const y = (-l1[0] * l2[2] + l1[2] * l2[0]) / det;
    return { kind: "finite", vars: vs, pts: [{ [vs[0]]: x, [vs[1]]: y }] };
  }
  return { kind: "unknown", vars: p.vars, pts: [] };
}

/** does point `pt` satisfy parsed equations (all for "and", any for "or")? null = cannot tell */
export function satisfies(p: Parsed, pt: Pt): boolean | null {
  if (p.kind !== "eqs") return null;
  if (!p.vars.every((v) => v in pt)) return null;
  const res = p.pieces.map((q) => Math.abs(evalNode(q.fNode, pt)) < 1e-6);
  return p.mode === "or" ? res.some(Boolean) : res.every(Boolean);
}

export type Relation = "equal" | "subset" | "superset" | "different" | "unknown";

function sameC(a: C[], b: C[]): boolean {
  return a.length === b.length && a.every((z) => b.some((w) => Math.hypot(w[0] - z[0], w[1] - z[1]) < TOL));
}

export function compareSets(a: SolSet, b: SolSet): Relation {
  if (a.kind === "unknown" || b.kind === "unknown") return "unknown";
  if (a.vars.join() !== b.vars.join()) return "unknown";
  if (a.kind === "all" && b.kind === "all") return "equal";
  if (a.kind === "all") return "superset";
  if (b.kind === "all") return "subset";
  if (a.complexRoots && b.complexRoots) {
    if (sameC(a.complexRoots, b.complexRoots)) return "equal";
    const aInB = a.complexRoots.every((z) => b.complexRoots!.some((w) => Math.hypot(w[0] - z[0], w[1] - z[1]) < TOL));
    const bInA = b.complexRoots.every((z) => a.complexRoots!.some((w) => Math.hypot(w[0] - z[0], w[1] - z[1]) < TOL));
    if (aInB && b.complexRoots.length > a.complexRoots.length) return "subset";
    if (bInA && a.complexRoots.length > b.complexRoots.length) return "superset";
    return "different";
  }
  const near = (p: Pt, q: Pt) => a.vars.every((v) => Math.abs(p[v] - q[v]) < TOL);
  const aInB = a.pts.every((p) => b.pts.some((q) => near(p, q)));
  const bInA = b.pts.every((q) => a.pts.some((p) => near(p, q)));
  if (aInB && bInA) return "equal";
  if (aInB && a.pts.length < b.pts.length) return "subset";
  if (bInA && b.pts.length < a.pts.length) return "superset";
  return "different";
}
