import { NextResponse } from "next/server";

import { parseEvaluationRequest } from "@/lib/interview/validation";
import { generateEvaluation } from "@/lib/openai/evaluation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = parseEvaluationRequest(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: "invalid_request", detail: parsed.error },
      { status: 400 },
    );
  }

  try {
    const evaluation = await generateEvaluation(parsed.value);
    return NextResponse.json(evaluation, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[interview/evaluate]", error);
    return NextResponse.json({ error: "evaluation_failed" }, { status: 502 });
  }
}
