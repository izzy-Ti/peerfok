interface Bucket {
  timestamps: number[];
}

declare global {
  var __peerfokRateLimits: Map<string, Bucket> | undefined;
}

function getStore(): Map<string, Bucket> {
  if (!globalThis.__peerfokRateLimits) {
    globalThis.__peerfokRateLimits = new Map<string, Bucket>();
  }
  return globalThis.__peerfokRateLimits;
}

/**
 * Sliding-window in-memory rate limiter for API mutation routes.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const store = getStore();
  const bucket = store.get(key) ?? { timestamps: [] };
  const cutoff = now - windowMs;

  bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);
  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }

  bucket.timestamps.push(now);
  store.set(key, bucket);

  // Periodic lightweight pruning to avoid unbounded memory growth.
  if (store.size > 5000) {
    for (const [k, v] of store.entries()) {
      const alive = v.timestamps.filter((ts) => ts > cutoff);
      if (alive.length === 0) store.delete(k);
      else v.timestamps = alive;
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
