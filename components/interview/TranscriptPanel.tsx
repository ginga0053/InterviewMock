"use client";

import { X } from "lucide-react";
import { useEffect } from "react";

import type { TranscriptMessage } from "@/lib/interview/types";
import { TranscriptTurn } from "./TranscriptTurn";

/**
 * The transcript is a companion, not the main event: hidden by default, shown
 * as an overlay only when the applicant asks for it.
 */
export function TranscriptPanel({
  messages,
  onClose,
}: {
  messages: TranscriptMessage[];
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 70,
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background:
            "color-mix(in srgb, var(--color-neutral-900) 42%, transparent)",
        }}
      />
      <aside
        aria-label="会話の文字起こし"
        style={{
          position: "relative",
          width: "min(400px, 100%)",
          height: "100%",
          background: "var(--color-surface)",
          borderLeft: "2px solid var(--color-divider)",
          display: "flex",
          flexDirection: "column",
          boxShadow: "var(--shadow-lg)",
          animation: "slidein .28s ease",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "18px 20px",
            borderBottom: "2px solid var(--color-divider)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              marginRight: "auto",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-heading)",
                fontWeight: 800,
                fontSize: 16,
              }}
            >
              会話の文字起こし
            </span>
            <span className="text-muted" style={{ fontSize: 11 }}>
              面接と並行して記録されています
            </span>
          </div>
          <button
            type="button"
            className="btn btn-icon btn-secondary"
            onClick={onClose}
            aria-label="閉じる"
          >
            <X width={18} height={18} strokeWidth={2} />
          </button>
        </div>

        <div style={{ overflow: "auto", padding: "0 20px 24px", flex: 1 }}>
          {messages.length === 0 ? (
            <p className="text-muted" style={{ fontSize: 13, paddingTop: 18 }}>
              まだ会話が記録されていません。
            </p>
          ) : (
            messages.map((message) => (
              <TranscriptTurn
                key={message.id}
                message={message}
                paddingBlock={15}
              />
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
