import { describe, expect, it } from "vitest";

import { mapRealtimeEvent } from "@/lib/interview/realtime-events";

const NOW = 1_700_000_000_000;

describe("mapRealtimeEvent", () => {
  it("ignores anything that is not a typed event", () => {
    expect(mapRealtimeEvent(null, NOW)).toEqual([]);
    expect(mapRealtimeEvent("session.created", NOW)).toEqual([]);
    expect(mapRealtimeEvent({}, NOW)).toEqual([]);
    expect(mapRealtimeEvent({ type: "response.audio.chunk" }, NOW)).toEqual([]);
  });

  it("reports the session becoming usable", () => {
    expect(mapRealtimeEvent({ type: "session.created" }, NOW)).toEqual([
      { type: "session_ready" },
    ]);
  });

  it("tracks who holds the turn", () => {
    expect(
      mapRealtimeEvent({ type: "input_audio_buffer.speech_started" }, NOW),
    ).toEqual([{ type: "voice", value: "user_speaking" }]);

    expect(
      mapRealtimeEvent({ type: "input_audio_buffer.speech_stopped" }, NOW),
    ).toEqual([{ type: "voice", value: "assistant_thinking" }]);

    expect(mapRealtimeEvent({ type: "response.created" }, NOW)).toEqual([
      { type: "voice", value: "assistant_thinking" },
    ]);

    expect(
      mapRealtimeEvent({ type: "output_audio_buffer.stopped" }, NOW),
    ).toEqual([{ type: "voice", value: "listening" }]);
  });

  it("collects the applicant's transcript", () => {
    expect(
      mapRealtimeEvent(
        {
          type: "conversation.item.input_audio_transcription.delta",
          item_id: "item_1",
          delta: "こん",
        },
        NOW,
      ),
    ).toEqual([
      {
        type: "transcript",
        event: {
          kind: "delta",
          id: "item_1",
          role: "user",
          text: "こん",
          at: NOW,
        },
      },
    ]);

    expect(
      mapRealtimeEvent(
        {
          type: "conversation.item.input_audio_transcription.completed",
          item_id: "item_1",
          transcript: "こんにちは。",
        },
        NOW,
      ),
    ).toEqual([
      {
        type: "transcript",
        event: {
          kind: "final",
          id: "item_1",
          role: "user",
          text: "こんにちは。",
          at: NOW,
        },
      },
    ]);
  });

  it("marks the interviewer as speaking while its transcript streams", () => {
    const actions = mapRealtimeEvent(
      {
        type: "response.output_audio_transcript.delta",
        item_id: "item_2",
        delta: "ご経歴を",
      },
      NOW,
    );

    expect(actions[0]).toEqual({ type: "voice", value: "assistant_speaking" });
    expect(actions[1]).toMatchObject({
      type: "transcript",
      event: { role: "assistant", kind: "delta", text: "ご経歴を" },
    });
  });

  it("drops transcript events that are missing their identifiers", () => {
    expect(
      mapRealtimeEvent(
        { type: "conversation.item.input_audio_transcription.delta", delta: "x" },
        NOW,
      ),
    ).toEqual([]);
  });

  it("does not treat a failed transcription as a session error", () => {
    expect(
      mapRealtimeEvent(
        { type: "conversation.item.input_audio_transcription.failed" },
        NOW,
      ),
    ).toEqual([]);
  });

  it("surfaces session errors with their message", () => {
    expect(
      mapRealtimeEvent(
        { type: "error", error: { message: "rate limit reached" } },
        NOW,
      ),
    ).toEqual([{ type: "error", message: "rate limit reached" }]);
  });
});
