import "server-only";

import { INTERVIEWER_INSTRUCTIONS } from "@/lib/interview/prompt";
import {
  CLIENT_SECRETS_URL,
  apiKey,
  realtimeModel,
  realtimeVoice,
  transcriptionModel,
  vadEagerness,
} from "./config";

export type RealtimeSessionCredentials = {
  /** Short-lived `ek_…` secret. The standard API key never leaves the server. */
  clientSecret: string;
  model: string;
  expiresAt: number | null;
};

/**
 * Creates the Realtime session and its ephemeral credential in one call.
 * The instructions, voice and VAD settings are pinned here rather than in the
 * browser so a client cannot rewrite the interviewer.
 */
export async function createRealtimeSession(): Promise<RealtimeSessionCredentials> {
  const model = realtimeModel();

  const response = await fetch(CLIENT_SECRETS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      session: {
        type: "realtime",
        model,
        instructions: INTERVIEWER_INSTRUCTIONS,
        audio: {
          input: {
            // Transcription language is auto-detected; pin it here if the
            // applicant's audio is being mis-detected.
            transcription: { model: transcriptionModel() },
            turn_detection: {
              type: "semantic_vad",
              eagerness: vadEagerness(),
              create_response: true,
              interrupt_response: true,
            },
          },
          output: { voice: realtimeVoice() },
        },
      },
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Failed to create realtime session (${response.status}): ${detail.slice(0, 500)}`,
    );
  }

  const payload = (await response.json()) as {
    value?: unknown;
    expires_at?: unknown;
    session?: { model?: unknown };
  };

  const clientSecret =
    typeof payload.value === "string" ? payload.value : null;
  if (!clientSecret) {
    throw new Error("Realtime session response did not contain a client secret");
  }

  return {
    clientSecret,
    model:
      typeof payload.session?.model === "string" ? payload.session.model : model,
    expiresAt:
      typeof payload.expires_at === "number" ? payload.expires_at : null,
  };
}
