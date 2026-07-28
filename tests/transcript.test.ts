import { describe, expect, it } from "vitest";

import {
  applyTranscriptEvent,
  buildEvaluationRequest,
  finalizedMessages,
} from "@/lib/interview/transcript";
import type { TranscriptMessage } from "@/lib/interview/types";

const base = (over: Partial<TranscriptMessage> = {}): TranscriptMessage => ({
  id: "a",
  role: "user",
  text: "",
  isFinal: false,
  createdAt: 0,
  ...over,
});

describe("applyTranscriptEvent", () => {
  it("appends a new streaming turn", () => {
    const result = applyTranscriptEvent([], {
      kind: "delta",
      id: "a",
      role: "user",
      text: "こん",
      at: 10,
    });

    expect(result).toEqual([
      { id: "a", role: "user", text: "こん", isFinal: false, createdAt: 10 },
    ]);
  });

  it("accumulates deltas onto the same turn", () => {
    let messages = applyTranscriptEvent([], {
      kind: "delta",
      id: "a",
      role: "user",
      text: "こん",
      at: 0,
    });
    messages = applyTranscriptEvent(messages, {
      kind: "delta",
      id: "a",
      role: "user",
      text: "にちは",
      at: 1,
    });

    expect(messages).toHaveLength(1);
    expect(messages[0].text).toBe("こんにちは");
    expect(messages[0].isFinal).toBe(false);
  });

  it("replaces streamed text with the confirmed transcript", () => {
    const messages = applyTranscriptEvent([base({ text: "こんに" })], {
      kind: "final",
      id: "a",
      role: "user",
      text: "こんにちは。よろしくお願いします。",
      at: 5,
    });

    expect(messages[0]).toMatchObject({
      text: "こんにちは。よろしくお願いします。",
      isFinal: true,
    });
  });

  it("ignores a repeated completion for the same item", () => {
    const confirmed = [base({ text: "確定", isFinal: true })];
    const messages = applyTranscriptEvent(confirmed, {
      kind: "final",
      id: "a",
      role: "user",
      text: "確定",
      at: 9,
    });

    expect(messages).toBe(confirmed);
    expect(messages).toHaveLength(1);
  });

  it("ignores deltas that arrive after the turn is confirmed", () => {
    const confirmed = [base({ text: "確定", isFinal: true })];
    const messages = applyTranscriptEvent(confirmed, {
      kind: "delta",
      id: "a",
      role: "user",
      text: "遅れた",
      at: 9,
    });

    expect(messages[0].text).toBe("確定");
  });

  it("keeps user and assistant turns separate and ordered", () => {
    let messages = applyTranscriptEvent([], {
      kind: "final",
      id: "ai-1",
      role: "assistant",
      text: "ご経歴を教えてください。",
      at: 0,
    });
    messages = applyTranscriptEvent(messages, {
      kind: "final",
      id: "user-1",
      role: "user",
      text: "Web開発をしていました。",
      at: 1,
    });

    expect(messages.map((m) => m.role)).toEqual(["assistant", "user"]);
  });
});

describe("finalizedMessages", () => {
  it("keeps confirmed, non-empty turns only", () => {
    const messages = [
      base({ id: "1", text: "確定", isFinal: true }),
      base({ id: "2", text: "途中", isFinal: false }),
      base({ id: "3", text: "   ", isFinal: true }),
    ];

    expect(finalizedMessages(messages).map((m) => m.id)).toEqual(["1"]);
  });
});

describe("buildEvaluationRequest", () => {
  it("sends only confirmed turns", () => {
    const messages = [
      base({ id: "1", text: "確定", isFinal: true }),
      base({ id: "2", text: "途中", isFinal: false }),
    ];

    expect(buildEvaluationRequest(messages, 300).messages).toEqual([
      { role: "user", text: "確定" },
    ]);
  });

  it("rounds and floors the duration", () => {
    expect(buildEvaluationRequest([], 298.6).durationSeconds).toBe(299);
    expect(buildEvaluationRequest([], -5).durationSeconds).toBe(0);
  });

  it("caps the number of messages, keeping the most recent", () => {
    const messages = Array.from({ length: 10 }, (_, i) =>
      base({ id: String(i), text: `発言${i}`, isFinal: true }),
    );

    const request = buildEvaluationRequest(messages, 300, {
      maxMessages: 3,
      maxCharsPerMessage: 100,
      maxTotalChars: 1000,
    });

    expect(request.messages.map((m) => m.text)).toEqual([
      "発言7",
      "発言8",
      "発言9",
    ]);
  });

  it("truncates a single overlong message", () => {
    const messages = [base({ id: "1", text: "あ".repeat(50), isFinal: true })];

    const request = buildEvaluationRequest(messages, 300, {
      maxMessages: 10,
      maxCharsPerMessage: 10,
      maxTotalChars: 1000,
    });

    expect(request.messages[0].text).toHaveLength(10);
  });

  it("drops the oldest turns once the total budget is spent", () => {
    const messages = [
      base({ id: "1", text: "あ".repeat(8), isFinal: true }),
      base({ id: "2", text: "い".repeat(8), isFinal: true }),
      base({ id: "3", text: "う".repeat(8), isFinal: true }),
    ];

    const request = buildEvaluationRequest(messages, 300, {
      maxMessages: 10,
      maxCharsPerMessage: 100,
      maxTotalChars: 20,
    });

    expect(request.messages.map((m) => m.text[0])).toEqual(["い", "う"]);
  });
});
