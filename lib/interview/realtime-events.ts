import type { TranscriptEvent } from "./transcript";
import type { VoiceStatus } from "./types";

/**
 * Realtime server events, translated into the few things this app cares about.
 * Kept pure and separate from the WebRTC plumbing so the mapping is testable
 * and so a change in event names touches one file.
 *
 * Event names follow the GA Realtime API. Anything unrecognised is ignored:
 * the session emits far more events than an interview UI needs.
 */
export type RealtimeAction =
  | { type: "session_ready" }
  | { type: "voice"; value: VoiceStatus }
  | { type: "transcript"; event: TranscriptEvent }
  | { type: "response_done" }
  | { type: "error"; message: string };

type UnknownEvent = Record<string, unknown>;

function str(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

export function mapRealtimeEvent(raw: unknown, now: number): RealtimeAction[] {
  if (typeof raw !== "object" || raw === null) return [];
  const event = raw as UnknownEvent;
  const type = str(event.type);
  if (!type) return [];

  switch (type) {
    case "session.created":
    case "session.updated":
      return [{ type: "session_ready" }];

    case "input_audio_buffer.speech_started":
      return [{ type: "voice", value: "user_speaking" }];

    case "input_audio_buffer.speech_stopped":
      // The turn is over; the model has not started speaking yet.
      return [{ type: "voice", value: "assistant_thinking" }];

    case "conversation.item.input_audio_transcription.delta": {
      const id = str(event.item_id);
      const delta = str(event.delta);
      if (!id || !delta) return [];
      return [
        {
          type: "transcript",
          event: { kind: "delta", id, role: "user", text: delta, at: now },
        },
      ];
    }

    case "conversation.item.input_audio_transcription.completed": {
      const id = str(event.item_id);
      const transcript = str(event.transcript);
      if (!id || transcript === null) return [];
      return [
        {
          type: "transcript",
          event: { kind: "final", id, role: "user", text: transcript, at: now },
        },
      ];
    }

    case "conversation.item.input_audio_transcription.failed":
      // A lost transcript must not take the interview down with it.
      return [];

    case "response.created":
      return [{ type: "voice", value: "assistant_thinking" }];

    case "response.output_audio_transcript.delta": {
      const id = str(event.item_id);
      const delta = str(event.delta);
      if (!id || !delta) return [];
      return [
        { type: "voice", value: "assistant_speaking" },
        {
          type: "transcript",
          event: { kind: "delta", id, role: "assistant", text: delta, at: now },
        },
      ];
    }

    case "response.output_audio_transcript.done": {
      const id = str(event.item_id);
      const transcript = str(event.transcript);
      if (!id || transcript === null) return [];
      return [
        {
          type: "transcript",
          event: {
            kind: "final",
            id,
            role: "assistant",
            text: transcript,
            at: now,
          },
        },
      ];
    }

    case "output_audio_buffer.started":
      return [{ type: "voice", value: "assistant_speaking" }];

    case "output_audio_buffer.stopped":
    case "output_audio_buffer.cleared":
      return [{ type: "voice", value: "listening" }];

    case "response.done":
      return [{ type: "response_done" }];

    case "error": {
      const error = event.error as UnknownEvent | undefined;
      const message =
        (error && str(error.message)) ?? "Realtime session reported an error";
      return [{ type: "error", message }];
    }

    default:
      return [];
  }
}
