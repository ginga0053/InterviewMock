import { NextResponse } from "next/server";

import { createRealtimeSession } from "@/lib/openai/realtime-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Issues the browser's short-lived Realtime credential.
 * Only the ephemeral secret and the model name are returned — never the
 * standard API key, and never the raw upstream error.
 */
export async function POST() {
  try {
    const session = await createRealtimeSession();
    return NextResponse.json(session, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[realtime/session]", error);
    return NextResponse.json(
      { error: "realtime_session_failed" },
      { status: 502 },
    );
  }
}
