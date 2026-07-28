import type { InterviewSession, InterviewStatus, MicState, VoiceStatus } from "./types";

export const DEFAULT_DURATION_SECONDS = 300;
/** Inside this many seconds the interviewer is told to head for the close. */
export const WRAP_UP_THRESHOLD_SECONDS = 60;
/** If the closing utterance never lands, cut the connection anyway. */
export const CLOSING_TIMEOUT_MS = 12_000;
/** A session that never reaches `session.created` is a failed connection. */
export const CONNECT_TIMEOUT_MS = 20_000;

export type Screen = "start" | "interview" | "evaluating" | "results" | "error";

/**
 * The single visual state the interview screen renders from. The Realtime
 * connection reports status + voiceStatus separately; this is the one place
 * those two axes are collapsed for the UI.
 */
export type UiInterviewState =
  | "connecting"
  | "listening"
  | "user"
  | "thinking"
  | "ai"
  | "ending"
  | "error";

export function deriveScreen(status: InterviewStatus): Screen {
  switch (status) {
    case "idle":
    case "requesting_microphone":
      return "start";
    case "connecting":
    case "interviewing":
    case "wrapping_up":
      return "interview";
    case "evaluating":
      return "evaluating";
    case "completed":
      return "results";
    case "error":
      return "error";
  }
}

export function deriveInterviewState(
  status: InterviewStatus,
  voiceStatus: VoiceStatus,
): UiInterviewState {
  if (status === "connecting") return "connecting";
  if (status === "wrapping_up") return "ending";
  if (status === "error") return "error";
  switch (voiceStatus) {
    case "user_speaking":
      return "user";
    case "assistant_thinking":
      return "thinking";
    case "assistant_speaking":
      return "ai";
    case "listening":
      return "listening";
    case "disconnected":
      return "connecting";
  }
}

/** Wall-clock remaining time. The model's own sense of time is not trusted. */
export function remainingSeconds(
  session: Pick<InterviewSession, "startedAt" | "durationLimitSeconds">,
  now: number,
): number {
  if (session.startedAt === null) return session.durationLimitSeconds;
  const elapsed = Math.floor((now - session.startedAt) / 1000);
  return Math.max(0, session.durationLimitSeconds - elapsed);
}

/** `5:00` — minutes unpadded, seconds padded, matching the design. */
export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** `05:00` — both fields padded, for the elapsed time on the results screen. */
export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function isFinalMinute(remaining: number): boolean {
  return remaining <= WRAP_UP_THRESHOLD_SECONDS && remaining > 0;
}

export function canStartInterview(
  micState: MicState,
  status: InterviewStatus,
): boolean {
  return micState === "available" && (status === "idle" || status === "error");
}

/** The clock only runs while the conversation is actually live. */
export function isTimerRunning(status: InterviewStatus): boolean {
  return status === "interviewing" || status === "wrapping_up";
}

export function createSession(
  durationLimitSeconds = DEFAULT_DURATION_SECONDS,
): InterviewSession {
  return {
    status: "idle",
    voiceStatus: "disconnected",
    startedAt: null,
    endedAt: null,
    durationLimitSeconds,
    messages: [],
    errorMessage: null,
  };
}
