"use client";

import type { CSSProperties } from "react";

import type { UiInterviewState } from "@/lib/interview/machine";

export type VizStyle = "bars" | "blocks" | "frame";

/** Who is speaking is carried by colour, not by a label. */
type VizMode = "connecting" | "idle" | "user" | "thinking" | "ai" | "ending";

const ACCENT = "var(--color-accent)";
const INK = "var(--color-neutral-800)";
const FAINT = "var(--color-neutral-400)";

export function vizModeFor(state: UiInterviewState): VizMode {
  switch (state) {
    case "listening":
      return "idle";
    case "user":
      return "user";
    case "thinking":
      return "thinking";
    case "ai":
      return "ai";
    case "ending":
      return "ending";
    default:
      return "connecting";
  }
}

const BAR_COUNT = 28;
const BLOCK_COUNT = 7;

export function Visualizer({
  style,
  state,
}: {
  style: VizStyle;
  state: UiInterviewState;
}) {
  const mode = vizModeFor(state);

  if (mode === "connecting" || mode === "ending") {
    return (
      <div
        aria-hidden
        style={{
          width: 56,
          height: 56,
          border: "3px solid var(--color-neutral-300)",
          borderTopColor: mode === "ending" ? ACCENT : FAINT,
          animation: "spin .9s linear infinite",
        }}
      />
    );
  }

  if (mode === "thinking") {
    return (
      <div
        aria-hidden
        style={{ display: "flex", gap: 11, alignItems: "center", height: 96 }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 16,
              height: 16,
              background: ACCENT,
              animation: `dotup 1s ease-in-out ${i * 0.18}s infinite`,
            }}
          />
        ))}
      </div>
    );
  }

  const active = mode === "ai" || mode === "user";
  const color = mode === "ai" ? ACCENT : mode === "user" ? INK : FAINT;

  if (style === "bars") {
    return (
      <div
        aria-hidden
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          height: 96,
          width: "min(360px, 82vw)",
        }}
      >
        {Array.from({ length: BAR_COUNT }, (_, i) => {
          const duration = 0.55 + ((i * 37) % 9) * 0.06;
          const delay = ((i * 53) % 20) * 0.05;
          const barStyle: CSSProperties = {
            width: 4,
            height: "100%",
            background: color,
            transformOrigin: "center",
            transform: active ? undefined : "scaleY(0.16)",
            opacity: active ? 1 : 0.4,
            animation: active
              ? `bar ${duration}s ease-in-out ${delay}s infinite`
              : "none",
            transition: "opacity .3s",
          };
          return <span key={i} style={barStyle} />;
        })}
      </div>
    );
  }

  if (style === "blocks") {
    return (
      <div
        aria-hidden
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 11,
          height: 96,
        }}
      >
        {Array.from({ length: BLOCK_COUNT }, (_, i) => (
          <span
            key={i}
            style={{
              width: 22,
              height: 22,
              background: color,
              transform: active ? undefined : "scale(0.55)",
              opacity: active ? 1 : 0.4,
              animation: active
                ? `blk 1.1s ease-in-out ${i * 0.12}s infinite`
                : "none",
              transition: "all .3s",
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden
      style={{
        position: "relative",
        width: 120,
        height: 120,
        display: "grid",
        placeItems: "center",
      }}
    >
      {active
        ? [0, 0.8].map((delay) => (
            <span
              key={delay}
              style={{
                position: "absolute",
                width: 116,
                height: 116,
                border: `2px solid ${color}`,
                animation: `sqring 1.6s ease-out ${delay}s infinite`,
              }}
            />
          ))
        : null}
      <span
        style={{
          width: 52,
          height: 52,
          background: color,
          opacity: active ? 0.95 : 0.45,
          animation: `sqbreathe ${active ? "1.4s" : "3.6s"} ease-in-out infinite`,
        }}
      />
    </div>
  );
}
