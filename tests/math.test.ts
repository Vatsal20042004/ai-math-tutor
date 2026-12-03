import { describe, expect, it } from "vitest";
import { verify } from "@/lib/math/check";
import type { Step } from "@/lib/types";

const S = (...t: string[]): Step[] => t.map((text, i) => ({ id: `s${i}`, text }));

describe("verifier finds the first broken line", () => {
  it("accepts a fully correct quadratic solution", () => {
    const v = verify("x^2 - 5x + 6 = 0", "solve", S("x^2 - 5x + 6 = 0", "(x - 2)(x - 3) = 0", "x = 2 or x = 3"));
    expect(v.status).toBe("solved");
  });

  it("flags a root with the wrong sign after factorising", () => {
    const v = verify("x^2 - 5x + 6 = 0", "solve", S("x^2 - 5x + 6 = 0", "(x - 2)(x - 3) = 0", "x = 2 or x = -3"));
    expect(v.status).toBe("broken");
    expect(v.breakIndex).toBe(2);
    expect(v.diagnosis?.misconceptionId).toBe("factor_root_sign");
  });

  it("flags distribution applied to one term only", () => {
    const v = verify("2(x + 3) = 14", "solve", S("2(x + 3) = 14", "2x + 3 = 14", "2x = 11", "x = 5.5"));
    expect(v.breakIndex).toBe(1);
    expect(v.diagnosis?.misconceptionId).toBe("distribution");
  });

  it("flags moving a term without changing its sign", () => {
    const v = verify("3x + 5 = 20", "solve", S("3x + 5 = 20", "3x = 25", "x = 25/3"));
    expect(v.breakIndex).toBe(1);
    expect(v.diagnosis?.misconceptionId).toBe("transposition_sign");
  });

  it("flags (a+b)^2 = a^2 + b^2", () => {
    const v = verify("(x + 3)^2 = 16", "solve", S("(x + 3)^2 = 16", "x^2 + 9 = 16", "x^2 = 7"));
    expect(v.breakIndex).toBe(1);
    expect(v.diagnosis?.misconceptionId).toBe("square_of_sum");
  });

  it("flags zero-product property used with a non-zero right side", () => {
    const v = verify("(x - 2)(x - 3) = 6", "solve", S("(x - 2)(x - 3) = 6", "x - 2 = 6 or x - 3 = 6"));
    expect(v.breakIndex).toBe(1);
    expect(v.diagnosis?.misconceptionId).toBe("zero_product_nonzero");
  });

  it("flags a lost solution when dividing by x", () => {
    const v = verify("x^2 = 3x", "solve", S("x^2 = 3x", "x = 3"));
    expect(v.breakIndex).toBe(1);
    expect(v.diagnosis?.misconceptionId).toBe("lost_solution");
  });

  it("flags dividing only one side", () => {
    const v = verify("2x = 10", "solve", S("2x = 10", "x = 10"));
    expect(v.breakIndex).toBe(1);
    expect(v.diagnosis?.misconceptionId).toBe("one_side_only");
  });

  it("handles linear systems and substitution", () => {
    const ok = verify("2x + y = 7; x - y = 2", "solve", S("2x + y = 7; x - y = 2", "3x = 9", "x = 3", "2(3) + y = 7", "y = 1", "x = 3, y = 1"));
    expect(ok.status).toBe("solved");
    const bad = verify("2x + y = 7; x - y = 2", "solve", S("2x + y = 7; x - y = 2", "3x = 5"));
    expect(bad.status).toBe("broken");
    expect(bad.breakIndex).toBe(1);
  });

  it("verifies trigonometric proofs line by line", () => {
    const ok = verify("(1 - cos(x)^2) / sin(x) = sin(x)", "prove", S("(1 - cos(x)^2) / sin(x)", "sin(x)^2 / sin(x)", "sin(x)"));
    expect(ok.status).toBe("solved");
    const bad = verify("(1 - cos(x)^2) / sin(x) = sin(x)", "prove", S("(1 - cos(x)^2) / sin(x)", "cos(x)^2 / sin(x)"));
    expect(bad.status).toBe("broken");
  });

  it("never blames the student for an unreadable line", () => {
    const v = verify("2x = 10", "solve", S("2x = 10", "@@@ ??", "x = 5"));
    expect(v.status).not.toBe("broken");
    expect(v.checks[1].ok).toBeNull();
  });
});
