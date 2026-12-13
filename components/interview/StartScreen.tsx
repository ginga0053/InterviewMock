"use client";

import { ArrowRight, Clock, Mic } from "lucide-react";

import type { MicState } from "@/lib/interview/types";
import { Brand } from "./Brand";
import { MicStatus } from "./MicStatus";

export function StartScreen({
  micState,
  busy,
  onCheckMic,
  onStart,
}: {
  micState: MicState;
  busy: boolean;
  onCheckMic: () => void;
  onStart: () => void;
}) {
  return (
    <div
      style={{
        maxWidth: 760,
        margin: "0 auto",
        padding: "clamp(32px,6vw,72px) clamp(20px,5vw,40px)",
      }}
    >
      <div style={{ marginBottom: "clamp(28px,5vw,44px)" }}>
        <Brand />
      </div>

      <h1
        style={{
          fontSize: "clamp(34px,5.5vw,48px)",
          margin: "0 0 16px",
          maxWidth: "16ch",
          textWrap: "balance",
        }}
      >
        落ち着いて、模擬面接。
      </h1>

      <p
        style={{
          fontSize: "clamp(16px,2vw,18px)",
          maxWidth: "50ch",
          margin: "0 0 20px",
          lineHeight: 1.7,
          textWrap: "pretty",
        }}
      >
        AI面接官とリアルタイムで模擬面接ができます。これまでのご経歴やご経験について、会話をしながらお伺いします。
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px 20px",
          fontSize: 13,
          color: "var(--color-neutral-700)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
          <Clock width={15} height={15} strokeWidth={2} />
          所要 5分
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
          自然な会話形式
        </span>
      </div>

      <div style={{ marginTop: "clamp(28px,5vw,44px)" }}>
        <MicStatus state={micState} />
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          marginTop: 24,
        }}
      >
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCheckMic}
          disabled={micState === "checking" || busy}
        >
          <Mic width={17} height={17} strokeWidth={2} />
          マイクを確認
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onStart}
          disabled={micState !== "available" || busy}
        >
          面接を始める
          <ArrowRight width={17} height={17} strokeWidth={2} />
        </button>
      </div>

      <p
        className="text-muted"
        style={{ fontSize: 12, marginTop: 28, maxWidth: "56ch" }}
      >
        このアプリは練習用であり、採用結果を判定するものではありません。安心して、いつも通りにお話しください。
      </p>
      <p
        className="text-muted"
        style={{ fontSize: 12, marginTop: 8, maxWidth: "56ch" }}
      >
        面接中の音声と文字起こしは、会話とフィードバック生成のためOpenAIへ送信されます。このアプリ自身は録音や面接履歴を保存しません。
      </p>
      <p
        className="text-muted"
        style={{ fontSize: 12, marginTop: 8, maxWidth: "56ch" }}
      >
        会社名、顧客名、未公開案件、認証情報などの機密情報は話さないでください。「面接を始める」を押すと、このデータ送信に同意したものとして扱います。
      </p>
    </div>
  );
}
