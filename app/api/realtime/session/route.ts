import { NextResponse } from "next/server";

import { createRealtimeSession } from "@/lib/openai/realtime-session";
import { guardRequest } from "@/lib/security/request-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Issues the browser's short-lived Realtime credential.
 * Only the ephemeral secret and the model name are returned — never the
 * standard API key, and never the raw upstream error.
 */
export async function POST(request: Request) {
  const guard = guardRequest(request, "session");
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 429 ? "rate_limited" : "forbidden" },
      {
        status: guard.status,
        headers:
          guard.status === 429
            ? { "Retry-After": String(guard.retryAfterSeconds) }
            : undefined,
      },
    );
  }

  try {
    const session = await createRealtimeSession();
    return NextResponse.json(session, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    console.error("[realtime/session] upstream request failed");
    return NextResponse.json(
      { error: "realtime_session_failed" },
      { status: 502 },
    );
  }
}
