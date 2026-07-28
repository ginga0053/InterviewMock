import type { TranscriptMessage } from "@/lib/interview/types";

export function TranscriptTurn({
  message,
  paddingBlock,
}: {
  message: TranscriptMessage;
  paddingBlock: number;
}) {
  const isAi = message.role === "assistant";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        paddingBlock,
        borderBottom: "1px solid var(--color-divider)",
      }}
    >
      <span
        style={{
          fontSize: 10,
          letterSpacing: ".1em",
          textTransform: "uppercase",
          color: isAi ? "var(--color-accent)" : "var(--color-neutral-600)",
          fontWeight: 800,
        }}
      >
        {isAi ? "AI面接官" : "あなた"}
      </span>
      <span
        style={{
          fontSize: 14,
          lineHeight: 1.65,
          opacity: message.isFinal ? 1 : 0.65,
        }}
      >
        {message.text}
      </span>
    </div>
  );
}
