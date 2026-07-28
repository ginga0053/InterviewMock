import { EVALUATION_LIMITS } from "./transcript";
import type { Evaluation, EvaluationRequest, TranscriptRole } from "./types";

export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const MAX_DURATION_SECONDS = 60 * 60;
const MAX_LIST_ITEMS = 3;

function isRole(value: unknown): value is TranscriptRole {
  return value === "user" || value === "assistant";
}

/**
 * Validates the evaluate endpoint's body. The transcript is user-controlled,
 * so both the shape and the size are checked before anything reaches OpenAI.
 */
export function parseEvaluationRequest(
  body: unknown,
): ParseResult<EvaluationRequest> {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "body must be an object" };
  }
  const raw = body as Record<string, unknown>;

  const duration = raw.durationSeconds;
  if (typeof duration !== "number" || !Number.isFinite(duration) || duration < 0) {
    return { ok: false, error: "durationSeconds must be a non-negative number" };
  }
  if (duration > MAX_DURATION_SECONDS) {
    return { ok: false, error: "durationSeconds is out of range" };
  }

  if (!Array.isArray(raw.messages)) {
    return { ok: false, error: "messages must be an array" };
  }
  if (raw.messages.length > EVALUATION_LIMITS.maxMessages) {
    return { ok: false, error: "too many messages" };
  }

  const messages: EvaluationRequest["messages"] = [];
  let total = 0;
  for (const item of raw.messages) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, error: "each message must be an object" };
    }
    const message = item as Record<string, unknown>;
    if (!isRole(message.role)) {
      return { ok: false, error: "message.role must be 'user' or 'assistant'" };
    }
    if (typeof message.text !== "string") {
      return { ok: false, error: "message.text must be a string" };
    }
    const text = message.text.trim();
    if (text.length === 0) continue;
    if (text.length > EVALUATION_LIMITS.maxCharsPerMessage) {
      return { ok: false, error: "message.text is too long" };
    }
    total += text.length;
    if (total > EVALUATION_LIMITS.maxTotalChars) {
      return { ok: false, error: "transcript is too long" };
    }
    messages.push({ role: message.role, text });
  }

  return {
    ok: true,
    value: { durationSeconds: Math.round(duration), messages },
  };
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, MAX_LIST_ITEMS);
}

/**
 * Validates the model's structured output before the UI renders it. Lists are
 * capped at three items here as well as in the prompt — the schema cannot
 * express `maxItems` under strict structured outputs.
 */
export function parseEvaluation(value: unknown): ParseResult<Evaluation> {
  if (typeof value !== "object" || value === null) {
    return { ok: false, error: "evaluation must be an object" };
  }
  const raw = value as Record<string, unknown>;
  if (typeof raw.summary !== "string" || raw.summary.trim().length === 0) {
    return { ok: false, error: "evaluation.summary is missing" };
  }

  return {
    ok: true,
    value: {
      summary: raw.summary.trim(),
      strengths: stringList(raw.strengths),
      improvements: stringList(raw.improvements),
      nextPractice: stringList(raw.nextPractice),
    },
  };
}
