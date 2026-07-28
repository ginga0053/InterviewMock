import "server-only";

import { EVALUATION_INSTRUCTIONS } from "@/lib/interview/prompt";
import { parseEvaluation } from "@/lib/interview/validation";
import type { Evaluation, EvaluationRequest } from "@/lib/interview/types";
import { RESPONSES_URL, apiKey, evaluationModel } from "./config";

const FEEDBACK_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "面接全体の総評。2〜4文。",
    },
    strengths: {
      type: "array",
      description: "よかった点。最大3件。",
      items: { type: "string" },
    },
    improvements: {
      type: "array",
      description: "次に伸ばせる点。最大3件。",
      items: { type: "string" },
    },
    nextPractice: {
      type: "array",
      description: "次回の練習課題。最大3件。",
      items: { type: "string" },
    },
  },
  required: ["summary", "strengths", "improvements", "nextPractice"],
  additionalProperties: false,
} as const;

function formatTranscript(request: EvaluationRequest): string {
  const minutes = Math.floor(request.durationSeconds / 60);
  const seconds = request.durationSeconds % 60;
  const header = `面接時間: ${minutes}分${String(seconds).padStart(2, "0")}秒`;

  if (request.messages.length === 0) {
    return `${header}\n\n（会話がほとんど記録されていません。）`;
  }

  const body = request.messages
    .map((m) => `${m.role === "assistant" ? "面接官" : "応募者"}：${m.text}`)
    .join("\n");

  return `${header}\n\n# 文字起こし\n${body}`;
}

/** Walks the Responses API output and concatenates its text parts. */
function extractOutputText(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) return "";
  const root = payload as Record<string, unknown>;

  if (typeof root.output_text === "string") return root.output_text;
  if (!Array.isArray(root.output)) return "";

  const chunks: string[] = [];
  for (const item of root.output) {
    if (typeof item !== "object" || item === null) continue;
    const content = (item as Record<string, unknown>).content;
    if (!Array.isArray(content)) continue;
    for (const part of content) {
      if (typeof part !== "object" || part === null) continue;
      const text = (part as Record<string, unknown>).text;
      if (typeof text === "string") chunks.push(text);
    }
  }
  return chunks.join("");
}

export async function generateEvaluation(
  request: EvaluationRequest,
): Promise<Evaluation> {
  const response = await fetch(RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: evaluationModel(),
      instructions: EVALUATION_INSTRUCTIONS,
      input: formatTranscript(request),
      max_output_tokens: 1200,
      text: {
        format: {
          type: "json_schema",
          name: "interview_feedback",
          strict: true,
          schema: FEEDBACK_SCHEMA,
        },
      },
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Evaluation request failed (${response.status}): ${detail.slice(0, 500)}`,
    );
  }

  const text = extractOutputText(await response.json());
  if (!text) throw new Error("Evaluation response was empty");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Evaluation response was not valid JSON");
  }

  const result = parseEvaluation(parsed);
  if (!result.ok) throw new Error(`Evaluation response invalid: ${result.error}`);
  return result.value;
}
