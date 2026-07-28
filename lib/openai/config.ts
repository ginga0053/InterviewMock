import "server-only";

/**
 * Every model name and OpenAI endpoint lives here, so a model change is a
 * one-file edit and no key handling leaks into feature code.
 */
export const OPENAI_API_BASE = "https://api.openai.com/v1";

export const CLIENT_SECRETS_URL = `${OPENAI_API_BASE}/realtime/client_secrets`;
export const RESPONSES_URL = `${OPENAI_API_BASE}/responses`;

export const realtimeModel = () =>
  process.env.OPENAI_REALTIME_MODEL || "gpt-realtime";

export const evaluationModel = () =>
  process.env.OPENAI_EVALUATION_MODEL || "gpt-4.1-mini";

export const realtimeVoice = () => process.env.OPENAI_REALTIME_VOICE || "marin";

export const transcriptionModel = () =>
  process.env.OPENAI_TRANSCRIPTION_MODEL || "gpt-4o-transcribe";

/** `low` keeps the interviewer from cutting in while the applicant thinks. */
export const vadEagerness = () => process.env.OPENAI_VAD_EAGERNESS || "low";

export function apiKey(): string {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");
  return key;
}
