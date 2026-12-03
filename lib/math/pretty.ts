/** Client-safe: turns "x^2 - 5x + 6 = 0" into a school-notebook look. No mathjs import. */
export function pretty(t: string): string {
  return t
    .replace(/\^2/g, "²")
    .replace(/\^3/g, "³")
    .replace(/sqrt\(([^()]*)\)/g, "√($1)")
    .replace(/\*/g, "·")
    .replace(/\bpi\b/g, "π")
    .replace(/\s+/g, " ")
    .trim();
}
