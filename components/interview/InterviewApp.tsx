"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import { useRealtimeInterview } from "@/hooks/use-realtime-interview";
import { DEMO_EVALUATION, DEMO_MESSAGES } from "@/lib/interview/demo-data";
import { finalizedMessages } from "@/lib/interview/transcript";
import { DemoPanel, type DemoOverride } from "./DemoPanel";
import { EndDialog } from "./EndDialog";
import { ErrorScreen } from "./ErrorScreen";
import { EvaluatingScreen } from "./EvaluatingScreen";
import { InterviewScreen } from "./InterviewScreen";
import { ResultsScreen } from "./ResultsScreen";
import { StartScreen } from "./StartScreen";
import { TranscriptPanel } from "./TranscriptPanel";
import type { VizStyle } from "./Visualizer";

/** `?demo=1` opens the review panel. The query string never changes mid-session. */
const subscribeToNothing = () => () => {};
const readDemoFlag = () =>
  new URLSearchParams(window.location.search).get("demo") === "1";

export function InterviewApp() {
  const interview = useRealtimeInterview();

  const [vizStyle, setVizStyle] = useState<VizStyle>("bars");
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [endDialogOpen, setEndDialogOpen] = useState(false);
  const [demo, setDemo] = useState<DemoOverride>({});
  const demoVisible = useSyncExternalStore(
    subscribeToNothing,
    readDemoFlag,
    () => false,
  );

  const { session } = interview;
  const screen = demo.screen ?? interview.screen;
  const interviewState = demo.interviewState ?? interview.interviewState;
  const micState = demo.micState ?? interview.micState;
  const errorType = demo.errorType ?? interview.errorType;
  const remaining = demo.remaining ?? interview.remaining;

  const demoActive = Object.keys(demo).length > 0;
  const messages =
    session.messages.length > 0
      ? session.messages
      : demoActive
        ? DEMO_MESSAGES
        : session.messages;
  const evaluation =
    interview.evaluation ?? (demoActive ? DEMO_EVALUATION : null);

  const durationSeconds = useMemo(() => {
    if (session.startedAt === null || session.endedAt === null) {
      return session.durationLimitSeconds;
    }
    return Math.min(
      Math.round((session.endedAt - session.startedAt) / 1000),
      session.durationLimitSeconds,
    );
  }, [session.startedAt, session.endedAt, session.durationLimitSeconds]);

  const busy =
    session.status === "requesting_microphone" ||
    session.status === "connecting";

  const clearDemo = () => setDemo({});

  const handleRestart = () => {
    clearDemo();
    setTranscriptOpen(false);
    setEndDialogOpen(false);
    interview.restart();
  };

  const handleConfirmEnd = () => {
    setEndDialogOpen(false);
    interview.endInterview();
  };

  return (
    <>
      {screen === "start" ? (
        <StartScreen
          micState={micState}
          busy={busy}
          onCheckMic={() => {
            clearDemo();
            void interview.checkMicrophone();
          }}
          onStart={() => {
            clearDemo();
            void interview.startInterview();
          }}
        />
      ) : null}

      {screen === "interview" ? (
        <InterviewScreen
          state={interviewState}
          remaining={remaining}
          vizStyle={vizStyle}
          messages={messages}
          onOpenTranscript={() => setTranscriptOpen(true)}
          onEndRequest={() => setEndDialogOpen(true)}
        />
      ) : null}

      {screen === "evaluating" ? <EvaluatingScreen /> : null}

      {screen === "results" ? (
        evaluation ? (
          <ResultsScreen
            evaluation={evaluation}
            messages={finalizedMessages(messages)}
            durationSeconds={durationSeconds}
            onRestart={handleRestart}
            onBackToStart={handleRestart}
          />
        ) : (
          <EvaluatingScreen />
        )
      ) : null}

      {screen === "error" ? (
        <ErrorScreen
          errorType={errorType}
          onRetry={() => {
            clearDemo();
            interview.retry();
          }}
          onViewTranscript={() => setTranscriptOpen(true)}
          onBackToStart={handleRestart}
        />
      ) : null}

      {transcriptOpen ? (
        <TranscriptPanel
          messages={messages}
          onClose={() => setTranscriptOpen(false)}
        />
      ) : null}

      {endDialogOpen ? (
        <EndDialog
          onCancel={() => setEndDialogOpen(false)}
          onConfirm={handleConfirmEnd}
        />
      ) : null}

      {demoVisible ? (
        <DemoPanel
          override={demo}
          onChange={setDemo}
          vizStyle={vizStyle}
          onVizStyleChange={setVizStyle}
          transcriptOpen={transcriptOpen}
          onToggleTranscript={() => setTranscriptOpen((open) => !open)}
        />
      ) : null}
    </>
  );
}
