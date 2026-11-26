const hits = new Map<string, number[]>();

/** Small in-memory sliding-window limiter; returns true when the call is allowed. */
export function allowRequest(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter(time => now - time < windowMs);
  if (recent.length >= limit) { hits.set(key, recent); return false; }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, times] of hits) if (!times.some(time => now - time < windowMs)) hits.delete(k);
  return true;
}
