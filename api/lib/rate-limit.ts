// api/lib/rate-limit.ts

/**
 * Simple in-memory rate limiter. Returns `true` if the key is
 * under the limit within the time window, otherwise `false`.
 */
const hits: Map<string, { count: number; ts: number }> = new Map();

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now - entry.ts > windowMs) {
    hits.set(key, { count: 1, ts: now });
    return true;
  }
  entry.count++;
  if (entry.count > limit) return false;
  return true;
}
