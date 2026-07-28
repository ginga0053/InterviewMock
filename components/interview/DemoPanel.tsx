"use client";

import { useState } from "react";

import type { Screen, UiInterviewState } from "@/lib/interview/machine";
import type { InterviewErrorType, MicState } from "@/lib/interview/types";
import type { VizStyle } from "./Visualizer";

/**
 * Review aid, not product surface: it overlays a state on top of the real
 * session so every screen can be checked without running an interview.
 * Only rendered when `?demo=1` is present.
 */
export type DemoOverride = {
  screen?: Screen;
  micState?: MicState;
  interviewState?: UiInterviewState;
  errorType?: InterviewErrorType;
  remaining?: number;
};

const SCREENS: [string, Screen][] = [
  ["開始", "start"],
  ["面接", "interview"],
  ["評価生成中", "evaluating"],
  ["結果", "results"],
  ["エラー", "error"],
];

const MIC_STATES: [string, MicState][] = [
  ["未確認", "unchecked"],
  ["確認中", "checking"],
  ["利用可能", "available"],
  ["許可拒否", "denied"],
  ["見つからない", "notfound"],
];

const INTERVIEW_STATES: [string, UiInterviewState][] = [
  ["接続中", "connecting"],
  ["聞いている", "listening"],
  ["あなたが話す", "user"],
  ["考えている", "thinking"],
  ["AIが話す", "ai"],
  ["終了処理", "ending"],
  ["接続エラー", "error"],
];

const VIZ_STYLES: [string, VizStyle][] = [
  ["バー", "bars"],
  ["ブロック", "blocks"],
  ["フレーム", "frame"],
];

const ERROR_TYPES: [string, InterviewErrorType][] = [
  ["マイク不許可", "mic"],
  ["接続失敗", "connect"],
  ["接続切断", "dropped"],
  ["生成失敗", "feedback"],
];

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        fontFamily: "var(--font-body)",
        fontSize: 11,
        lineHeight: 1.2,
        padding: "5px 8px",
        cursor: "pointer",
        border: `1px solid ${active ? "var(--color-accent)" : "var(--color-divider)"}`,
        background: active ? "var(--color-accent)" : "transparent",
        color: active ? "var(--color-bg)" : "var(--color-text)",
      }}
    >
      {label}
    </button>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div
        style={{
          fontSize: 10,
          letterSpacing: ".08em",
          textTransform: "uppercase",
          color: "var(--color-neutral-600)",
          fontWeight: 800,
          marginBottom: 6,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{children}</div>
    </div>
  );
}

export function DemoPanel({
  override,
  onChange,
  vizStyle,
  onVizStyleChange,
  onToggleTranscript,
  transcriptOpen,
}: {
  override: DemoOverride;
  onChange: (next: DemoOverride) => void;
  vizStyle: VizStyle;
  onVizStyleChange: (style: VizStyle) => void;
  onToggleTranscript: () => void;
  transcriptOpen: boolean;
}) {
  const [open, setOpen] = useState(true);
  const patch = (next: DemoOverride) => onChange({ ...override, ...next });

  const wrap: React.CSSProperties = {
    position: "fixed",
    top: 12,
    right: 12,
    zIndex: 90,
    fontFamily: "var(--font-body)",
  };

  if (!open) {
    return (
      <div style={wrap}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          style={{
            fontFamily: "var(--font-heading)",
            fontWeight: 800,
            fontSize: 12,
            padding: "8px 12px",
            background: "var(--color-text)",
            color: "var(--color-bg)",
            border: "none",
            cursor: "pointer",
          }}
        >
          デモパネル
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        ...wrap,
        width: 240,
        maxHeight: "92vh",
        overflow: "auto",
        background: "var(--color-surface)",
        border: "1px solid var(--color-divider)",
        boxShadow: "var(--shadow-lg)",
        padding: 14,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-heading)",
            fontWeight: 800,
            fontSize: 13,
          }}
        >
          デモパネル
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            fontSize: 15,
            lineHeight: 1,
            color: "var(--color-text)",
          }}
          aria-label="デモパネルを閉じる"
        >
          ✕
        </button>
      </div>
      <div
        style={{
          fontSize: 10,
          color: "var(--color-neutral-600)",
          marginBottom: 12,
          lineHeight: 1.5,
        }}
      >
        確認用：各画面と状態を切り替えられます
      </div>

      <Group title="画面">
        {SCREENS.map(([label, value]) => (
          <Chip
            key={value}
            label={label}
            active={override.screen === value}
            onClick={() => patch({ screen: value })}
          />
        ))}
      </Group>

      <Group title="マイク状態（開始画面）">
        {MIC_STATES.map(([label, value]) => (
          <Chip
            key={value}
            label={label}
            active={override.micState === value}
            onClick={() => patch({ micState: value })}
          />
        ))}
      </Group>

      <Group title="面接の状態">
        {INTERVIEW_STATES.map(([label, value]) => (
          <Chip
            key={value}
            label={label}
            active={override.interviewState === value}
            onClick={() => patch({ screen: "interview", interviewState: value })}
          />
        ))}
      </Group>

      <Group title="ビジュアライザー">
        {VIZ_STYLES.map(([label, value]) => (
          <Chip
            key={value}
            label={label}
            active={vizStyle === value}
            onClick={() => onVizStyleChange(value)}
          />
        ))}
      </Group>

      <Group title="残り時間">
        <Chip
          label="5:00"
          active={override.remaining === 300}
          onClick={() => patch({ remaining: 300 })}
        />
        <Chip
          label="残り1分"
          active={override.remaining === 58}
          onClick={() => patch({ remaining: 58 })}
        />
      </Group>

      <Group title="エラー種別">
        {ERROR_TYPES.map(([label, value]) => (
          <Chip
            key={value}
            label={label}
            active={override.screen === "error" && override.errorType === value}
            onClick={() => patch({ screen: "error", errorType: value })}
          />
        ))}
      </Group>

      <Group title="その他">
        <Chip
          label="文字起こし切替"
          active={transcriptOpen}
          onClick={onToggleTranscript}
        />
        <Chip label="解除" active={false} onClick={() => onChange({})} />
      </Group>
    </div>
  );
}
