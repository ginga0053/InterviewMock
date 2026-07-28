"use client";

import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { useState } from "react";

import { formatDuration } from "@/lib/interview/machine";
import type { Evaluation, TranscriptMessage } from "@/lib/interview/types";
import { Brand } from "./Brand";
import { TranscriptTurn } from "./TranscriptTurn";

type MarkerStyle = "accent" | "neutral" | "outline";

const MARKER: Record<MarkerStyle, React.CSSProperties> = {
  accent: { background: "var(--color-accent)", marginTop: 8 },
  neutral: { background: "var(--color-neutral-700)", marginTop: 8 },
  outline: { border: "2px solid var(--color-accent)", marginTop: 7 },
};

function FeedbackList({
  title,
  hint,
  items,
  marker,
}: {
  title: string;
  hint: string;
  items: string[];
  marker: MarkerStyle;
}) {
  return (
    <div>
      <h3 style={{ fontSize: 19, margin: "0 0 4px" }}>{title}</h3>
      <p className="text-muted" style={{ fontSize: 12, margin: "0 0 8px" }}>
        {hint}
      </p>
      {items.length === 0 ? (
        <p className="text-muted" style={{ fontSize: 13, margin: 0 }}>
          今回の会話からは、この観点で挙げられる内容がありませんでした。
        </p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {items.map((text) => (
            <li
              key={text}
              style={{
                display: "flex",
                gap: 11,
                paddingBlock: 11,
                borderBottom: "1px solid var(--color-divider)",
                alignItems: "flex-start",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  flex: "none",
                  boxSizing: "border-box",
                  ...MARKER[marker],
                }}
              />
              <span style={{ fontSize: 14, lineHeight: 1.6 }}>{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ResultsScreen({
  evaluation,
  messages,
  durationSeconds,
  onRestart,
  onBackToStart,
}: {
  evaluation: Evaluation;
  messages: TranscriptMessage[];
  durationSeconds: number;
  onRestart: () => void;
  onBackToStart: () => void;
}) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  return (
    <div
      style={{
        maxWidth: 840,
        margin: "0 auto",
        padding: "clamp(32px,6vw,72px) clamp(20px,5vw,40px)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 11,
          marginBottom: "clamp(24px,4vw,36px)",
        }}
      >
        <Brand size={16} fontSize={14} />
        <span className="tag tag-neutral" style={{ marginLeft: "auto" }}>
          面接完了
        </span>
      </div>

      <h1 style={{ fontSize: "clamp(30px,5vw,44px)", margin: "0 0 10px" }}>
        おつかれさまでした。
      </h1>

      <div
        className="text-muted"
        style={{
          fontSize: 14,
          display: "flex",
          flexWrap: "wrap",
          gap: "8px 18px",
        }}
      >
        <span>
          面接時間{"　"}
          <span
            style={{
              color: "var(--color-text)",
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatDuration(durationSeconds)}
          </span>
        </span>
        <span>形式　自然な会話形式</span>
      </div>

      <hr className="hr" />

      <div
        style={{
          fontSize: 11,
          letterSpacing: ".08em",
          textTransform: "uppercase",
          fontWeight: 800,
          color: "var(--color-accent)",
          marginBottom: 10,
        }}
      >
        総評
      </div>
      <p
        style={{
          fontSize: "clamp(16px,2vw,18px)",
          lineHeight: 1.7,
          margin: 0,
          maxWidth: "64ch",
          textWrap: "pretty",
        }}
      >
        {evaluation.summary}
      </p>

      <hr className="hr" />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "clamp(24px,4vw,40px)",
        }}
      >
        <FeedbackList
          title="よかった点"
          hint="今回うまくできていたところです。"
          items={evaluation.strengths}
          marker="accent"
        />
        <FeedbackList
          title="次に伸ばせる点"
          hint="できていない点ではなく、次の練習で伸びるところです。"
          items={evaluation.improvements}
          marker="neutral"
        />
        <FeedbackList
          title="次回の練習課題"
          hint="次の面接練習で試してみましょう。"
          items={evaluation.nextPractice}
          marker="outline"
        />
      </div>

      <hr className="hr" />

      <button
        type="button"
        className="btn btn-secondary btn-block"
        onClick={() => setTranscriptOpen((open) => !open)}
        aria-expanded={transcriptOpen}
        style={{ justifyContent: "space-between" }}
      >
        会話全文を{transcriptOpen ? "閉じる" : "表示"}
        {transcriptOpen ? (
          <ChevronUp width={18} height={18} strokeWidth={2} />
        ) : (
          <ChevronDown width={18} height={18} strokeWidth={2} />
        )}
      </button>

      {transcriptOpen ? (
        <div
          style={{
            marginTop: 8,
            border: "1px solid var(--color-divider)",
            padding: "4px 18px 8px",
          }}
        >
          {messages.length === 0 ? (
            <p className="text-muted" style={{ fontSize: 13, paddingTop: 14 }}>
              会話が記録されていません。
            </p>
          ) : (
            messages.map((message) => (
              <TranscriptTurn
                key={message.id}
                message={message}
                paddingBlock={14}
              />
            ))
          )}
        </div>
      ) : null}

      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}
      >
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          <RotateCcw width={17} height={17} strokeWidth={2} />
          もう一度面接する
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBackToStart}
        >
          最初の画面へ戻る
        </button>
      </div>
    </div>
  );
}
