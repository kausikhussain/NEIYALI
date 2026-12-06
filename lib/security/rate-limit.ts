/**
 * In-memory sliding window rate limiter per IP + route bucket.
 * Protects public POST endpoints against automated abuse while staying zero-dependency.
 */

const windows = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxRequests = 15,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const hits = (windows.get(key) || []).filter((t) => t > cutoff);

  if (hits.length >= maxRequests) {
    const oldest = hits[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    windows.set(key, hits);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  hits.push(now);
  windows.set(key, hits);

  // Prevent unbounded key growth in long-lived instances
  if (windows.size > 5000) {
    const firstKey = windows.keys().next().value;
    if (firstKey) windows.delete(firstKey);
  }

  return {
    allowed: true,
    remaining: maxRequests - hits.length,
    retryAfterSeconds: 0,
  };
}
