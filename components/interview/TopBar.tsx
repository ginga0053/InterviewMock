"use client";

import { Clock, Mic } from "lucide-react";

import type { UiInterviewState } from "@/lib/interview/machine";
import { formatTimer, isFinalMinute } from "@/lib/interview/machine";
import { Brand } from "./Brand";

const CONNECTION_COPY: Record<
  UiInterviewState,
  { label: string; dot: string }
> = {
  connecting: { label: "接続しています", dot: "var(--color-neutral-400)" },
  listening: { label: "接続済み", dot: "var(--color-text)" },
  user: { label: "接続済み", dot: "var(--color-text)" },
  thinking: { label: "接続済み", dot: "var(--color-text)" },
  ai: { label: "接続済み", dot: "var(--color-text)" },
  ending: { label: "終了処理中", dot: "var(--color-neutral-400)" },
  error: { label: "接続エラー", dot: "var(--color-accent)" },
};

export function TopBar({
  state,
  remaining,
  micActive,
}: {
  state: UiInterviewState;
  remaining: number;
  micActive: boolean;
}) {
  const connection = CONNECTION_COPY[state];
  const finalMinute = isFinalMinute(remaining);

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "14px 20px",
        padding: "14px clamp(16px,4vw,32px)",
        borderBottom: "2px solid var(--color-divider)",
      }}
    >
      <span style={{ marginRight: "auto" }}>
        <Brand size={14} fontSize={14} />
      </span>

      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          fontSize: 12,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            background: connection.dot,
            display: "block",
          }}
        />
        {connection.label}
      </span>

      <span
        className="text-muted"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12,
        }}
      >
        <Mic width={15} height={15} strokeWidth={2} />
        {micActive ? "マイク オン" : "マイク オフ"}
      </span>

      <span
        aria-live="off"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          fontFamily: "var(--font-heading)",
          fontWeight: 800,
          fontSize: "clamp(20px,3vw,26px)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <Clock
          width={18}
          height={18}
          strokeWidth={2}
          style={
            finalMinute
              ? { color: "var(--color-accent)" }
              : { opacity: 0.55 }
          }
        />
        <span style={finalMinute ? { color: "var(--color-accent-700)" } : undefined}>
          {formatTimer(remaining)}
        </span>
      </span>
    </div>
  );
}
