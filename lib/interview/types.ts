export type InterviewStatus =
  | "idle"
  | "requesting_microphone"
  | "connecting"
  | "interviewing"
  | "wrapping_up"
  | "evaluating"
  | "completed"
  | "error";

export type VoiceStatus =
  | "disconnected"
  | "listening"
  | "user_speaking"
  | "assistant_thinking"
  | "assistant_speaking";

export type TranscriptRole = "user" | "assistant";

export type TranscriptMessage = {
  id: string;
  role: TranscriptRole;
  text: string;
  isFinal: boolean;
  createdAt: number;
};

export type InterviewSession = {
  status: InterviewStatus;
  voiceStatus: VoiceStatus;
  startedAt: number | null;
  endedAt: number | null;
  durationLimitSeconds: number;
  messages: TranscriptMessage[];
  errorMessage: string | null;
};

export type MicState =
  | "unchecked"
  | "checking"
  | "available"
  | "denied"
  | "notfound";

/** Error buckets the UI knows how to explain. Raw errors never reach the screen. */
export type InterviewErrorType = "mic" | "connect" | "dropped" | "feedback";

export type Evaluation = {
  summary: string;
  strengths: string[];
  improvements: string[];
  nextPractice: string[];
};

export type EvaluationRequest = {
  durationSeconds: number;
  messages: { role: TranscriptRole; text: string }[];
};
