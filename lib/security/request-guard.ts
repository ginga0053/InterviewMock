import "server-only";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

export type RateLimitResult =
  | { allowed: true; remaining: number; resetAt: number }
  | { allowed: false; retryAfterSeconds: number; resetAt: number };

function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function rateLimitSettings(kind: "session" | "evaluation") {
  return {
    limit: positiveInteger(
      kind === "session"
        ? process.env.RATE_LIMIT_SESSION_REQUESTS
        : process.env.RATE_LIMIT_EVALUATION_REQUESTS,
      kind === "session" ? 5 : 10,
    ),
    windowMs:
      positiveInteger(process.env.RATE_LIMIT_WINDOW_SECONDS, 600) * 1_000,
  };
}

export function clientIdentifier(request: Request): string {
  // These headers must be overwritten by the trusted deployment proxy. Never
  // append an untrusted client-supplied value at the edge.
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    forwarded ??
    "unknown"
  );
}

export function isSameSiteRequest(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "same-site" && site !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const host = forwardedHost ?? request.headers.get("host") ?? requestUrl.host;
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProto ?? requestUrl.protocol.replace(":", "");
    return new URL(origin).origin === `${protocol}://${host}`;
  } catch {
    return false;
  }
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [bucketKey, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(bucketKey);
      }
      if (buckets.size >= MAX_BUCKETS) buckets.delete(buckets.keys().next().value!);
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1_000)),
      resetAt: current.resetAt,
    };
  }

  current.count += 1;
  return { allowed: true, remaining: limit - current.count, resetAt: current.resetAt };
}

export function guardRequest(request: Request, kind: "session" | "evaluation") {
  if (!isSameSiteRequest(request)) return { ok: false as const, status: 403 };

  const settings = rateLimitSettings(kind);
  const result = consumeRateLimit(
    `${kind}:${clientIdentifier(request)}`,
    settings.limit,
    settings.windowMs,
  );
  if (!result.allowed) {
    return {
      ok: false as const,
      status: 429,
      retryAfterSeconds: result.retryAfterSeconds,
    };
  }
  return { ok: true as const };
}
