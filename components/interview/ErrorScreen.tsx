"use client";

import { ArrowLeft, RotateCcw, TriangleAlert } from "lucide-react";

import type { InterviewErrorType } from "@/lib/interview/types";

/** Plain language only — no status codes, no stack traces. */
const ERROR_COPY: Record<
  InterviewErrorType,
  { title: string; description: string }
> = {
  mic: {
    title: "マイクを利用できません",
    description:
      "マイクの使用が許可されていないため、面接を始められません。ブラウザの設定でマイクの使用を許可してから、もう一度お試しください。",
  },
  connect: {
    title: "AI面接官に接続できません",
    description:
      "ただいま接続が混み合っているか、通信が不安定なようです。少し時間をおいてから、もう一度お試しください。",
  },
  dropped: {
    title: "接続が途切れました",
    description:
      "面接の途中で接続が切れてしまいました。ここまでの会話は保存されています。もう一度接続するか、これまでの内容をご確認いただけます。",
  },
  feedback: {
    title: "フィードバックを作成できませんでした",
    description:
      "面接内容の振り返りに失敗しました。会話の記録は保存されていますので、もう一度お試しいただけます。",
  },
};

export function ErrorScreen({
  errorType,
  onRetry,
  onViewTranscript,
  onBackToStart,
}: {
  errorType: InterviewErrorType;
  onRetry: () => void;
  onViewTranscript: () => void;
  onBackToStart: () => void;
}) {
  const copy = ERROR_COPY[errorType];
  const canViewTranscript = errorType === "dropped" || errorType === "feedback";

  return (
    <div
      style={{
        maxWidth: 560,
        margin: "0 auto",
        padding: "clamp(40px,10vh,120px) 24px",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <span
        aria-hidden
        style={{
          width: 48,
          height: 48,
          display: "grid",
          placeItems: "center",
          background: "var(--color-accent-100)",
          color: "var(--color-accent-700)",
          marginBottom: 22,
        }}
      >
        <TriangleAlert width={26} height={26} strokeWidth={2} />
      </span>

      <h1 style={{ fontSize: "clamp(26px,4vw,36px)", margin: "0 0 12px" }}>
        {copy.title}
      </h1>
      <p
        className="text-muted"
        style={{
          fontSize: 16,
          lineHeight: 1.7,
          margin: "0 0 28px",
          maxWidth: "52ch",
        }}
      >
        {copy.description}
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <RotateCcw width={17} height={17} strokeWidth={2} />
          再試行
        </button>
        {canViewTranscript ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onViewTranscript}
          >
            取得済みの会話を見る
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBackToStart}
        >
          <ArrowLeft width={17} height={17} strokeWidth={2} />
          最初の画面へ戻る
        </button>
      </div>
    </div>
  );
}
