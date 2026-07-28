"use client";

import { Clock, FileText, TriangleAlert } from "lucide-react";

import type { UiInterviewState } from "@/lib/interview/machine";
import { isFinalMinute } from "@/lib/interview/machine";
import type { TranscriptMessage } from "@/lib/interview/types";
import { TopBar } from "./TopBar";
import { Visualizer, type VizStyle } from "./Visualizer";

const STATE_COPY: Record<UiInterviewState, { label: string; hint: string }> = {
  connecting: {
    label: "接続しています",
    hint: "AI面接官と接続しています。少々お待ちください。",
  },
  listening: {
    label: "AIが聞いています",
    hint: "あなたの発言をお待ちしています。ゆっくりお話しください。",
  },
  user: {
    label: "あなたが話しています",
    hint: "あなたの声を認識しています。",
  },
  thinking: {
    label: "AIが考えています",
    hint: "いまのお話を整理しています。",
  },
  ai: {
    label: "AI面接官が話しています",
    hint: "落ち着いて聞きましょう。",
  },
  ending: {
    label: "面接を終了しています",
    hint: "会話を保存しています。",
  },
  error: {
    label: "接続エラー",
    hint: "再接続しています。会話はそのまま続けられます。",
  },
};

const BANNER_STYLE = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "11px clamp(16px,4vw,32px)",
  background: "var(--color-accent-100)",
  borderBottom: "1px solid var(--color-divider)",
  fontSize: 13,
  color: "var(--color-accent-800)",
} as const;

function lastText(
  messages: TranscriptMessage[],
  role: TranscriptMessage["role"],
): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === role && messages[i].text.trim().length > 0) {
      return messages[i].text;
    }
  }
  return "";
}

export function InterviewScreen({
  state,
  remaining,
  vizStyle,
  messages,
  onOpenTranscript,
  onEndRequest,
}: {
  state: UiInterviewState;
  remaining: number;
  vizStyle: VizStyle;
  messages: TranscriptMessage[];
  onOpenTranscript: () => void;
  onEndRequest: () => void;
}) {
  const copy = STATE_COPY[state];
  const finalMinute = isFinalMinute(remaining);
  const showUtterance = ["listening", "user", "thinking", "ai"].includes(state);
  const aiUtterance = lastText(messages, "assistant");
  const userUtterance = lastText(messages, "user");

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <TopBar
        state={state}
        remaining={remaining}
        micActive={state !== "connecting" && state !== "ending"}
      />

      {finalMinute ? (
        <div style={{ ...BANNER_STYLE, animation: "fadein .35s ease" }}>
          <Clock width={16} height={16} strokeWidth={2} style={{ flex: "none" }} />
          まもなく終了します（残り約1分）。今のお話でひと区切りつけていきましょう。
        </div>
      ) : null}

      {state === "error" ? (
        <div style={BANNER_STYLE} role="status">
          <TriangleAlert
            width={16}
            height={16}
            strokeWidth={2}
            style={{ flex: "none" }}
          />
          接続が不安定です。再接続しています。会話はそのまま続けていただけます。
        </div>
      ) : null}

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "clamp(24px,4vw,40px)",
          padding: "clamp(28px,5vw,56px) clamp(20px,5vw,40px)",
        }}
      >
        <div style={{ display: "grid", placeItems: "center", height: 120 }}>
          <Visualizer style={vizStyle} state={state} />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 7,
            textAlign: "center",
          }}
          role="status"
        >
          <span
            style={{
              fontFamily: "var(--font-heading)",
              fontWeight: 800,
              fontSize: "clamp(19px,2.6vw,23px)",
            }}
          >
            {copy.label}
          </span>
          <span className="text-muted" style={{ fontSize: 13, maxWidth: "36ch" }}>
            {copy.hint}
          </span>
        </div>

        {showUtterance && (aiUtterance || userUtterance) ? (
          <div
            style={{
              width: "min(640px, 100%)",
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              gap: 22,
            }}
          >
            {aiUtterance ? (
              <div>
                <div
                  style={{
                    fontSize: 11,
                    letterSpacing: ".08em",
                    textTransform: "uppercase",
                    fontWeight: 800,
                    color: "var(--color-accent)",
                    marginBottom: 7,
                  }}
                >
                  AI面接官
                </div>
                <p
                  style={{
                    fontSize: "clamp(19px,2.4vw,25px)",
                    lineHeight: 1.55,
                    margin: 0,
                    textWrap: "pretty",
                  }}
                >
                  {aiUtterance}
                </p>
              </div>
            ) : null}

            {userUtterance ? (
              <div>
                <div
                  style={{
                    fontSize: 11,
                    letterSpacing: ".08em",
                    textTransform: "uppercase",
                    fontWeight: 800,
                    color: "var(--color-neutral-600)",
                    marginBottom: 7,
                  }}
                >
                  あなた
                </div>
                <p
                  style={{
                    fontSize: 15,
                    lineHeight: 1.65,
                    margin: 0,
                    color: "var(--color-neutral-700)",
                    textWrap: "pretty",
                  }}
                >
                  {userUtterance}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          padding: "14px clamp(16px,4vw,32px)",
          borderTop: "2px solid var(--color-divider)",
        }}
      >
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onOpenTranscript}
          style={{ paddingInline: "var(--space-2)" }}
        >
          <FileText width={17} height={17} strokeWidth={2} />
          文字起こしを開く
        </button>
        <span style={{ flex: 1 }} />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onEndRequest}
          disabled={state === "ending"}
        >
          面接を終了
        </button>
      </div>
    </div>
  );
}
