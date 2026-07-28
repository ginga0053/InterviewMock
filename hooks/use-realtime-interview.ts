"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  CLOSING_TIMEOUT_MS,
  CONNECT_TIMEOUT_MS,
  DEFAULT_DURATION_SECONDS,
  WRAP_UP_THRESHOLD_SECONDS,
  createSession,
  deriveInterviewState,
  deriveScreen,
  isTimerRunning,
} from "@/lib/interview/machine";
import {
  CLOSING_INSTRUCTIONS,
  INTERVIEWER_INSTRUCTIONS,
  OPENING_INSTRUCTIONS,
  WRAP_UP_INSTRUCTIONS,
} from "@/lib/interview/prompt";
import { mapRealtimeEvent } from "@/lib/interview/realtime-events";
import { applyTranscriptEvent, buildEvaluationRequest } from "@/lib/interview/transcript";
import type {
  Evaluation,
  InterviewErrorType,
  InterviewSession,
  MicState,
  VoiceStatus,
} from "@/lib/interview/types";
import { parseEvaluation } from "@/lib/interview/validation";
import { RealtimeConnection } from "@/lib/realtime/connection";
import { useInterviewTimer } from "./use-interview-timer";

/** A transient warning banner clears itself; it is not a dead connection. */
const WARNING_VISIBLE_MS = 6000;

function turnInstruction(extra: string): string {
  return `${INTERVIEWER_INSTRUCTIONS}\n\n# 現在の進行指示\n${extra}`;
}

function micStateFromError(error: unknown): MicState {
  const name = (error as { name?: string } | null)?.name;
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "notfound";
  }
  return "denied";
}

export function useRealtimeInterview(
  durationLimitSeconds: number = DEFAULT_DURATION_SECONDS,
) {
  const [session, setSession] = useState<InterviewSession>(() =>
    createSession(durationLimitSeconds),
  );
  const [micState, setMicState] = useState<MicState>("unchecked");
  const [errorType, setErrorType] = useState<InterviewErrorType>("connect");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [connectionWarning, setConnectionWarning] = useState(false);

  // The interviewer's voice sink. Created on demand and never rendered: it
  // exists only to play the remote track, so it stays out of the component tree.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const connectionRef = useRef<RealtimeConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef(session);

  const openingSentRef = useRef(false);
  const wrapUpSentRef = useRef(false);
  const closingRef = useRef(false);
  const evaluatedRef = useRef(false);
  const closingTimeoutRef = useRef<number | null>(null);
  const warningTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const ensureAudioElement = useCallback(() => {
    if (!audioRef.current) {
      const element = document.createElement("audio");
      element.autoplay = true;
      audioRef.current = element;
    }
    return audioRef.current;
  }, []);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const teardown = useCallback(() => {
    if (closingTimeoutRef.current !== null) {
      window.clearTimeout(closingTimeoutRef.current);
      closingTimeoutRef.current = null;
    }
    // Clear the ref first: a close we asked for must not look like a drop.
    const connection = connectionRef.current;
    connectionRef.current = null;
    connection?.close();
    stopStream();
    const audio = audioRef.current;
    if (audio) audio.srcObject = null;
  }, [stopStream]);

  useEffect(() => {
    return () => {
      if (warningTimeoutRef.current !== null) {
        window.clearTimeout(warningTimeoutRef.current);
      }
      teardown();
    };
  }, [teardown]);

  // ── incoming events ───────────────────────────────────────────────────
  const setVoice = useCallback((value: VoiceStatus) => {
    setSession((prev) =>
      prev.status === "interviewing" || prev.status === "wrapping_up"
        ? { ...prev, voiceStatus: value }
        : prev,
    );
  }, []);

  const finalizeClosing = useCallback(() => {
    if (closingTimeoutRef.current !== null) {
      window.clearTimeout(closingTimeoutRef.current);
      closingTimeoutRef.current = null;
    }
    const connection = connectionRef.current;
    connectionRef.current = null;
    connection?.close();
    stopStream();
    setSession((prev) =>
      prev.status === "evaluating" || prev.status === "completed"
        ? prev
        : {
            ...prev,
            status: "evaluating",
            voiceStatus: "disconnected",
            endedAt: Date.now(),
          },
    );
  }, [stopStream]);

  const markReady = useCallback(() => {
    setSession((prev) =>
      prev.status === "connecting"
        ? {
            ...prev,
            status: "interviewing",
            voiceStatus: "listening",
            startedAt: Date.now(),
          }
        : prev,
    );

    // The interviewer greets first, so the applicant is never left in silence.
    if (!openingSentRef.current) {
      openingSentRef.current = true;
      connectionRef.current?.send({
        type: "response.create",
        response: { instructions: turnInstruction(OPENING_INSTRUCTIONS) },
      });
    }
  }, []);

  const raiseWarning = useCallback(() => {
    setConnectionWarning(true);
    if (warningTimeoutRef.current !== null) {
      window.clearTimeout(warningTimeoutRef.current);
    }
    warningTimeoutRef.current = window.setTimeout(
      () => setConnectionWarning(false),
      WARNING_VISIBLE_MS,
    );
  }, []);

  const handleEvent = useCallback(
    (raw: unknown) => {
      for (const action of mapRealtimeEvent(raw, Date.now())) {
        switch (action.type) {
          case "session_ready":
            markReady();
            break;
          case "voice":
            setVoice(action.value);
            break;
          case "transcript":
            setSession((prev) => ({
              ...prev,
              messages: applyTranscriptEvent(prev.messages, action.event),
            }));
            break;
          case "response_done":
            if (closingRef.current) finalizeClosing();
            else setVoice("listening");
            break;
          case "error":
            raiseWarning();
            break;
        }
      }
    },
    [finalizeClosing, markReady, raiseWarning, setVoice],
  );

  const handleClose = useCallback(() => {
    // A hang-up we asked for — the closing utterance, a restart, unmounting —
    // has already cleared the ref and must not surface as a dropped call.
    if (closingRef.current || connectionRef.current === null) return;
    connectionRef.current = null;
    stopStream();
    setErrorType("dropped");
    setSession((prev) => ({
      ...prev,
      status: "error",
      voiceStatus: "disconnected",
      endedAt: Date.now(),
      errorMessage: "connection_lost",
    }));
  }, [stopStream]);

  // ── ending ────────────────────────────────────────────────────────────
  const beginClosing = useCallback(
    (interrupt: boolean) => {
      if (closingRef.current) return;
      closingRef.current = true;
      setSession((prev) => ({ ...prev, status: "wrapping_up" }));

      const connection = connectionRef.current;
      if (!connection) {
        finalizeClosing();
        return;
      }

      const speaking =
        sessionRef.current.voiceStatus === "assistant_speaking" ||
        sessionRef.current.voiceStatus === "assistant_thinking";
      if (interrupt && speaking) {
        connection.send({ type: "response.cancel" });
        connection.send({ type: "output_audio_buffer.clear" });
      }

      // Stop the detector from opening new turns, then ask for the close.
      connection.send({
        type: "session.update",
        session: {
          type: "realtime",
          audio: {
            input: {
              turn_detection: {
                type: "semantic_vad",
                create_response: false,
                interrupt_response: false,
              },
            },
          },
        },
      });
      connection.send({
        type: "response.create",
        response: { instructions: turnInstruction(CLOSING_INSTRUCTIONS) },
      });

      // If the closing utterance never completes, leave anyway.
      closingTimeoutRef.current = window.setTimeout(
        finalizeClosing,
        CLOSING_TIMEOUT_MS,
      );
    },
    [finalizeClosing],
  );

  // A connection that negotiates but never becomes a session would otherwise
  // leave the applicant staring at “接続しています”.
  useEffect(() => {
    if (session.status !== "connecting") return;
    const id = window.setTimeout(() => {
      teardown();
      setErrorType("connect");
      setSession((prev) =>
        prev.status === "connecting"
          ? { ...prev, status: "error", errorMessage: "connect_timeout" }
          : prev,
      );
    }, CONNECT_TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, [session.status, teardown]);

  // ── clock ─────────────────────────────────────────────────────────────
  const running = isTimerRunning(session.status);
  const remaining = useInterviewTimer(
    session.startedAt,
    session.durationLimitSeconds,
    running,
  );

  useEffect(() => {
    if (session.status !== "interviewing") return;
    if (remaining <= 0) {
      beginClosing(false);
      return;
    }
    if (remaining <= WRAP_UP_THRESHOLD_SECONDS && !wrapUpSentRef.current) {
      wrapUpSentRef.current = true;
      connectionRef.current?.send({
        type: "session.update",
        session: {
          type: "realtime",
          instructions: turnInstruction(WRAP_UP_INSTRUCTIONS),
        },
      });
    }
  }, [remaining, session.status, beginClosing]);

  // ── evaluation ────────────────────────────────────────────────────────
  const runEvaluation = useCallback(async () => {
    const current = sessionRef.current;
    const elapsed =
      current.startedAt !== null && current.endedAt !== null
        ? Math.round((current.endedAt - current.startedAt) / 1000)
        : current.durationLimitSeconds;

    const payload = buildEvaluationRequest(
      current.messages,
      Math.min(elapsed, current.durationLimitSeconds),
    );

    try {
      const response = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`status ${response.status}`);

      const parsed = parseEvaluation(await response.json());
      if (!parsed.ok) throw new Error(parsed.error);

      setEvaluation(parsed.value);
      setSession((prev) => ({ ...prev, status: "completed" }));
    } catch (error) {
      console.error("[interview] evaluation failed", error);
      setErrorType("feedback");
      setSession((prev) => ({
        ...prev,
        status: "error",
        errorMessage: "evaluation_failed",
      }));
    }
  }, []);

  useEffect(() => {
    if (session.status !== "evaluating" || evaluatedRef.current) return;
    evaluatedRef.current = true;
    void runEvaluation();
  }, [session.status, runEvaluation]);

  // ── actions ───────────────────────────────────────────────────────────
  const checkMicrophone = useCallback(async () => {
    setMicState("checking");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Permission is what we wanted; release the device until the interview.
      stream.getTracks().forEach((track) => track.stop());
      setMicState("available");
    } catch (error) {
      setMicState(micStateFromError(error));
    }
  }, []);

  const startInterview = useCallback(async () => {
    openingSentRef.current = false;
    wrapUpSentRef.current = false;
    closingRef.current = false;
    evaluatedRef.current = false;
    setEvaluation(null);
    setConnectionWarning(false);
    setSession({
      ...createSession(durationLimitSeconds),
      status: "requesting_microphone",
    });

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicState("available");
    } catch (error) {
      setMicState(micStateFromError(error));
      setErrorType("mic");
      setSession((prev) => ({
        ...prev,
        status: "error",
        errorMessage: "microphone_unavailable",
      }));
      return;
    }

    setSession((prev) => ({ ...prev, status: "connecting" }));

    try {
      const response = await fetch("/api/realtime/session", { method: "POST" });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const credentials = (await response.json()) as {
        clientSecret?: string;
        model?: string;
      };
      if (!credentials.clientSecret || !credentials.model) {
        throw new Error("malformed session response");
      }

      connectionRef.current = await RealtimeConnection.connect({
        clientSecret: credentials.clientSecret,
        model: credentials.model,
        stream,
        audioElement: ensureAudioElement(),
        onEvent: handleEvent,
        onOpen: () => setConnectionWarning(false),
        onClose: handleClose,
      });
    } catch (error) {
      console.error("[interview] connection failed", error);
      stopStream();
      setErrorType("connect");
      setSession((prev) => ({
        ...prev,
        status: "error",
        errorMessage: "connect_failed",
      }));
    }
  }, [
    durationLimitSeconds,
    ensureAudioElement,
    handleClose,
    handleEvent,
    stopStream,
  ]);

  /** Applicant pressed “面接を終了” and confirmed. */
  const endInterview = useCallback(() => beginClosing(true), [beginClosing]);

  const restart = useCallback(() => {
    teardown();
    openingSentRef.current = false;
    wrapUpSentRef.current = false;
    closingRef.current = false;
    evaluatedRef.current = false;
    setEvaluation(null);
    setConnectionWarning(false);
    setSession(createSession(durationLimitSeconds));
  }, [durationLimitSeconds, teardown]);

  const retry = useCallback(() => {
    if (errorType === "mic") {
      setSession(createSession(durationLimitSeconds));
      void checkMicrophone();
      return;
    }
    if (errorType === "feedback") {
      evaluatedRef.current = false;
      setSession((prev) => ({ ...prev, status: "evaluating" }));
      return;
    }
    void startInterview();
  }, [checkMicrophone, durationLimitSeconds, errorType, startInterview]);

  const interviewState = connectionWarning
    ? ("error" as const)
    : deriveInterviewState(session.status, session.voiceStatus);

  return {
    session,
    micState,
    errorType,
    evaluation,
    remaining,
    screen: deriveScreen(session.status),
    interviewState,
    checkMicrophone,
    startInterview,
    endInterview,
    restart,
    retry,
  };
}

export type RealtimeInterview = ReturnType<typeof useRealtimeInterview>;
