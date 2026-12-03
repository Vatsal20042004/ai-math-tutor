import { describe, expect, it } from "vitest";
import { spokenToMath } from "@/lib/voice";
import { parseStep } from "@/lib/math/parse";

describe("spoken maths", () => {
  it.each([
    ["two x plus six equals fourteen", "2 x + 6 = 14"],
    ["x squared minus five x plus six equals zero", "x^2 - 5 x + 6 = 0"],
    ["open bracket x minus two close bracket open bracket x minus three close bracket equals zero", "( x - 2 ) ( x - 3 ) = 0"],
    ["x equals two or x equals three", "x = 2 or x = 3"],
    ["x equals 5 point 5", "x = 5.5"],
    ["x equals 8 divided by 2", "x = 8 / 2"],
  ])("%s", (said, math) => {
    expect(spokenToMath(said)).toBe(math);
  });

  it("produces text the checker can parse", () => {
    expect(parseStep(spokenToMath("two x plus six equals fourteen")).kind).toBe("eqs");
  });
});
