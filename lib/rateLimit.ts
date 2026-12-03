/** Tiny in-memory sliding-window limiter - protects a free-tier key from being drained. */
const hits = new Map<string, number[]>();

export function allow(ip: string, perMin = Number(process.env.RATE_LIMIT_PER_MIN) || 12): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= perMin) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}
