"use client";

import { useEffect, useRef } from "react";

export function EndDialog({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return (
    <div className="dialog-backdrop" style={{ zIndex: 80 }}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="end-dialog-title"
      >
        <div className="dialog-title" id="end-dialog-title">
          面接を終了しますか？
        </div>
        <p className="dialog-body">
          終了すると会話がひと区切りとなり、フィードバックの作成に進みます。まだお話しになりたいことがあれば、このまま面接を続けられます。
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            ref={cancelRef}
          >
            面接を続ける
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            終了してフィードバックを見る
          </button>
        </div>
      </div>
    </div>
  );
}
