"use client";

import { Check, Mic, MicOff, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import type { MicState } from "@/lib/interview/types";

type Copy = {
  title: string;
  hint: string;
  icon: ReactNode;
  tone: "neutral" | "attention";
};

const ICON_PROPS = { width: 22, height: 22, strokeWidth: 2 } as const;

function copyFor(state: MicState): Copy {
  switch (state) {
    case "checking":
      return {
        title: "マイクを確認しています…",
        hint: "ブラウザの許可ダイアログに応答してください。",
        tone: "neutral",
        icon: (
          <span
            style={{
              width: 20,
              height: 20,
              border: "3px solid var(--color-neutral-300)",
              borderTopColor: "var(--color-neutral-700)",
              animation: "spin .8s linear infinite",
            }}
          />
        ),
      };
    case "available":
      return {
        title: "マイクを利用できます",
        hint: "準備ができました。面接を始められます。",
        tone: "neutral",
        icon: <Check {...ICON_PROPS} strokeWidth={2.4} />,
      };
    case "denied":
      return {
        title: "マイクの使用が許可されていません",
        hint: "ブラウザの設定でマイクを許可してから、もう一度お試しください。",
        tone: "attention",
        icon: <TriangleAlert {...ICON_PROPS} />,
      };
    case "notfound":
      return {
        title: "マイクが見つかりません",
        hint: "マイクが接続されているかご確認のうえ、再確認してください。",
        tone: "attention",
        icon: <MicOff {...ICON_PROPS} />,
      };
    case "unchecked":
      return {
        title: "マイクは未確認です",
        hint: "面接の前にマイクを確認しましょう。",
        tone: "neutral",
        icon: <Mic {...ICON_PROPS} />,
      };
  }
}

export function MicStatus({ state }: { state: MicState }) {
  const copy = copyFor(state);
  const attention = copy.tone === "attention";

  return (
    <div
      role="status"
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 14,
        padding: "16px 18px",
        border: "1px solid var(--color-divider)",
        background: attention
          ? "var(--color-accent-100)"
          : "var(--color-neutral-100)",
      }}
    >
      <span
        style={{
          width: 34,
          height: 34,
          display: "grid",
          placeItems: "center",
          flex: "none",
          color: attention
            ? "var(--color-accent-700)"
            : state === "available"
              ? "var(--color-accent)"
              : "var(--color-neutral-700)",
        }}
      >
        {copy.icon}
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span
          style={{
            fontWeight: 800,
            fontSize: 14,
            color: attention ? "var(--color-accent-800)" : undefined,
          }}
        >
          {copy.title}
        </span>
        <span
          className={attention ? undefined : "text-muted"}
          style={{
            fontSize: 12,
            color: attention ? "var(--color-accent-800)" : undefined,
            opacity: attention ? 0.85 : undefined,
          }}
        >
          {copy.hint}
        </span>
      </div>
    </div>
  );
}
