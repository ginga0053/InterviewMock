import { describe, expect, it } from "vitest";

import {
  clientIdentifier,
  consumeRateLimit,
  isSameSiteRequest,
} from "@/lib/security/request-guard";

describe("request guard", () => {
  it("accepts a matching origin and rejects a cross-site request", () => {
    expect(
      isSameSiteRequest(
        new Request("https://example.com/api/test", {
          headers: { origin: "https://example.com", "sec-fetch-site": "same-origin" },
        }),
      ),
    ).toBe(true);
    expect(
      isSameSiteRequest(
        new Request("https://example.com/api/test", {
          headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
        }),
      ),
    ).toBe(false);
  });

  it("uses the first proxy-provided address", () => {
    const request = new Request("https://example.com", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    expect(clientIdentifier(request)).toBe("203.0.113.10");
  });

  it("returns retry timing after the configured limit", () => {
    const key = `test-${crypto.randomUUID()}`;
    expect(consumeRateLimit(key, 2, 10_000, 1_000)).toMatchObject({
      allowed: true,
      remaining: 1,
    });
    expect(consumeRateLimit(key, 2, 10_000, 2_000)).toMatchObject({
      allowed: true,
      remaining: 0,
    });
    expect(consumeRateLimit(key, 2, 10_000, 3_000)).toEqual({
      allowed: false,
      retryAfterSeconds: 8,
      resetAt: 11_000,
    });
  });
});
