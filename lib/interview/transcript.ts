import type {
  EvaluationRequest,
  TranscriptMessage,
  TranscriptRole,
} from "./types";

/**
 * Transcripts arrive as a stream of partial and final pieces, keyed by the
 * Realtime item id. Streaming text is kept apart from confirmed text: only
 * confirmed text is ever sent for evaluation.
 */
export type TranscriptEvent = {
  kind: "delta" | "final";
  id: string;
  role: TranscriptRole;
  text: string;
  at: number;
};

export function applyTranscriptEvent(
  messages: TranscriptMessage[],
  event: TranscriptEvent,
): TranscriptMessage[] {
  const index = messages.findIndex((m) => m.id === event.id);

  if (index === -1) {
    return [
      ...messages,
      {
        id: event.id,
        role: event.role,
        text: event.text,
        isFinal: event.kind === "final",
        createdAt: event.at,
      },
    ];
  }

  const existing = messages[index];

  // Once a turn is confirmed it is closed: late deltas and repeated
  // completions for the same item must not duplicate or reopen it.
  if (existing.isFinal) return messages;

  const next: TranscriptMessage =
    event.kind === "final"
      ? { ...existing, text: event.text, isFinal: true }
      : { ...existing, text: existing.text + event.text };

  if (next.text === existing.text && next.isFinal === existing.isFinal) {
    return messages;
  }

  const copy = messages.slice();
  copy[index] = next;
  return copy;
}

/** Confirmed turns only, in arrival order, with empty ones dropped. */
export function finalizedMessages(
  messages: TranscriptMessage[],
): TranscriptMessage[] {
  return messages.filter((m) => m.isFinal && m.text.trim().length > 0);
}

export const EVALUATION_LIMITS = {
  maxMessages: 80,
  maxCharsPerMessage: 2000,
  maxTotalChars: 12000,
} as const;

/**
 * Builds the evaluation payload under a hard size budget — the transcript is
 * user-controlled input and must not grow the request without bound.
 * The tail of the conversation is kept when trimming: it is the part the
 * applicant most recently practiced.
 */
export function buildEvaluationRequest(
  messages: TranscriptMessage[],
  durationSeconds: number,
  limits: {
    maxMessages: number;
    maxCharsPerMessage: number;
    maxTotalChars: number;
  } = EVALUATION_LIMITS,
): EvaluationRequest {
  const trimmed = finalizedMessages(messages)
    .slice(-limits.maxMessages)
    .map((m) => ({
      role: m.role,
      text: m.text.trim().slice(0, limits.maxCharsPerMessage),
    }));

  const kept: EvaluationRequest["messages"] = [];
  let total = 0;
  for (let i = trimmed.length - 1; i >= 0; i--) {
    total += trimmed[i].text.length;
    if (total > limits.maxTotalChars) break;
    kept.unshift(trimmed[i]);
  }

  return {
    durationSeconds: Math.max(0, Math.round(durationSeconds)),
    messages: kept,
  };
}
