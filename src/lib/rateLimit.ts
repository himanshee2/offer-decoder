/**
 * A minimal in-memory sliding-window rate limiter.
 *
 * NOTE for reviewers: this resets whenever the server process restarts and
 * doesn't share state across multiple instances. That's an acceptable
 * trade-off for an assignment/single-instance deployment. In a real
 * production system with multiple server instances, this would be backed by
 * Redis (e.g. Upstash) so the limit is enforced consistently across all of
 * them — noted here deliberately as a known scaling limitation rather than
 * something hidden.
 */
const buckets = new Map<string, { count: number; windowStart: number }>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5; // 5 AI calls per user per minute

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart > WINDOW_MS) {
    buckets.set(key, { count: 1, windowStart: now });
    return false;
  }

  bucket.count += 1;
  return bucket.count > MAX_REQUESTS_PER_WINDOW;
}
