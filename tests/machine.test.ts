import { describe, expect, it } from "vitest";

import {
  DEFAULT_DURATION_SECONDS,
  canStartInterview,
  createSession,
  deriveInterviewState,
  deriveScreen,
  formatDuration,
  formatTimer,
  isFinalMinute,
  isTimerRunning,
  remainingSeconds,
} from "@/lib/interview/machine";

describe("remainingSeconds", () => {
  it("returns the full limit before the interview starts", () => {
    expect(
      remainingSeconds({ startedAt: null, durationLimitSeconds: 300 }, 1_000),
    ).toBe(300);
  });

  it("counts down against the wall clock", () => {
    expect(
      remainingSeconds(
        { startedAt: 1_000_000, durationLimitSeconds: 300 },
        1_000_000 + 42_000,
      ),
    ).toBe(258);
  });

  it("never goes below zero", () => {
    expect(
      remainingSeconds(
        { startedAt: 1_000_000, durationLimitSeconds: 300 },
        1_000_000 + 900_000,
      ),
    ).toBe(0);
  });
});

describe("formatting", () => {
  it("formats the countdown with unpadded minutes", () => {
    expect(formatTimer(300)).toBe("5:00");
    expect(formatTimer(58)).toBe("0:58");
    expect(formatTimer(-3)).toBe("0:00");
  });

  it("formats the elapsed duration with padded minutes", () => {
    expect(formatDuration(300)).toBe("05:00");
    expect(formatDuration(65)).toBe("01:05");
  });
});

describe("isFinalMinute", () => {
  it("is true inside the last minute only", () => {
    expect(isFinalMinute(61)).toBe(false);
    expect(isFinalMinute(60)).toBe(true);
    expect(isFinalMinute(1)).toBe(true);
    expect(isFinalMinute(0)).toBe(false);
  });
});

describe("deriveScreen", () => {
  it("maps each status to a screen", () => {
    expect(deriveScreen("idle")).toBe("start");
    expect(deriveScreen("requesting_microphone")).toBe("start");
    expect(deriveScreen("connecting")).toBe("interview");
    expect(deriveScreen("interviewing")).toBe("interview");
    expect(deriveScreen("wrapping_up")).toBe("interview");
    expect(deriveScreen("evaluating")).toBe("evaluating");
    expect(deriveScreen("completed")).toBe("results");
    expect(deriveScreen("error")).toBe("error");
  });
});

describe("deriveInterviewState", () => {
  it("prefers the interview status over the voice status", () => {
    expect(deriveInterviewState("connecting", "listening")).toBe("connecting");
    expect(deriveInterviewState("wrapping_up", "assistant_speaking")).toBe(
      "ending",
    );
    expect(deriveInterviewState("error", "listening")).toBe("error");
  });

  it("maps the voice status while the interview is live", () => {
    expect(deriveInterviewState("interviewing", "listening")).toBe("listening");
    expect(deriveInterviewState("interviewing", "user_speaking")).toBe("user");
    expect(deriveInterviewState("interviewing", "assistant_thinking")).toBe(
      "thinking",
    );
    expect(deriveInterviewState("interviewing", "assistant_speaking")).toBe(
      "ai",
    );
    expect(deriveInterviewState("interviewing", "disconnected")).toBe(
      "connecting",
    );
  });
});

describe("guards", () => {
  it("runs the clock only during the conversation", () => {
    expect(isTimerRunning("interviewing")).toBe(true);
    expect(isTimerRunning("wrapping_up")).toBe(true);
    expect(isTimerRunning("connecting")).toBe(false);
    expect(isTimerRunning("evaluating")).toBe(false);
  });

  it("allows starting only with a working microphone", () => {
    expect(canStartInterview("available", "idle")).toBe(true);
    expect(canStartInterview("available", "error")).toBe(true);
    expect(canStartInterview("unchecked", "idle")).toBe(false);
    expect(canStartInterview("denied", "idle")).toBe(false);
    expect(canStartInterview("available", "interviewing")).toBe(false);
  });
});

describe("createSession", () => {
  it("starts idle with an empty transcript", () => {
    expect(createSession()).toEqual({
      status: "idle",
      voiceStatus: "disconnected",
      startedAt: null,
      endedAt: null,
      durationLimitSeconds: DEFAULT_DURATION_SECONDS,
      messages: [],
      errorMessage: null,
    });
  });
});
