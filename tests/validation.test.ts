import { describe, expect, it } from "vitest";

import { EVALUATION_LIMITS } from "@/lib/interview/transcript";
import {
  parseEvaluation,
  parseEvaluationRequest,
} from "@/lib/interview/validation";

describe("parseEvaluationRequest", () => {
  it("accepts a well-formed body", () => {
    const result = parseEvaluationRequest({
      durationSeconds: 298,
      messages: [
        { role: "assistant", text: "これまでのご経歴を教えてください。" },
        { role: "user", text: "Web開発を経験してきました。" },
      ],
    });

    expect(result).toEqual({
      ok: true,
      value: {
        durationSeconds: 298,
        messages: [
          { role: "assistant", text: "これまでのご経歴を教えてください。" },
          { role: "user", text: "Web開発を経験してきました。" },
        ],
      },
    });
  });

  it("rejects a malformed body", () => {
    expect(parseEvaluationRequest(null).ok).toBe(false);
    expect(parseEvaluationRequest({ messages: [] }).ok).toBe(false);
    expect(
      parseEvaluationRequest({ durationSeconds: 10, messages: {} }).ok,
    ).toBe(false);
    expect(
      parseEvaluationRequest({
        durationSeconds: 10,
        messages: [{ role: "system", text: "x" }],
      }).ok,
    ).toBe(false);
    expect(
      parseEvaluationRequest({
        durationSeconds: 10,
        messages: [{ role: "user", text: 42 }],
      }).ok,
    ).toBe(false);
  });

  it("rejects an out-of-range duration", () => {
    expect(parseEvaluationRequest({ durationSeconds: -1, messages: [] }).ok).toBe(
      false,
    );
    expect(
      parseEvaluationRequest({ durationSeconds: 99_999, messages: [] }).ok,
    ).toBe(false);
  });

  it("drops blank turns", () => {
    const result = parseEvaluationRequest({
      durationSeconds: 60,
      messages: [{ role: "user", text: "   " }],
    });

    expect(result).toEqual({ ok: true, value: { durationSeconds: 60, messages: [] } });
  });

  it("refuses an oversized transcript", () => {
    const long = "あ".repeat(EVALUATION_LIMITS.maxCharsPerMessage + 1);
    expect(
      parseEvaluationRequest({
        durationSeconds: 60,
        messages: [{ role: "user", text: long }],
      }).ok,
    ).toBe(false);

    expect(
      parseEvaluationRequest({
        durationSeconds: 60,
        messages: Array.from(
          { length: EVALUATION_LIMITS.maxMessages + 1 },
          () => ({ role: "user", text: "はい" }),
        ),
      }).ok,
    ).toBe(false);
  });
});

describe("parseEvaluation", () => {
  it("normalises the model output", () => {
    const result = parseEvaluation({
      summary: "  落ち着いて話せていました。 ",
      strengths: ["具体例があった", "", 12, "結論が明確", "四つ目", "五つ目"],
      improvements: null,
      nextPractice: ["60秒で自己紹介"],
    });

    expect(result).toEqual({
      ok: true,
      value: {
        summary: "落ち着いて話せていました。",
        strengths: ["具体例があった", "結論が明確", "四つ目"],
        improvements: [],
        nextPractice: ["60秒で自己紹介"],
      },
    });
  });

  it("rejects output without a summary", () => {
    expect(parseEvaluation({ strengths: [] }).ok).toBe(false);
    expect(parseEvaluation({ summary: "   " }).ok).toBe(false);
    expect(parseEvaluation("ok").ok).toBe(false);
  });
});
