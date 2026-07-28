"use client";

import { useEffect, useState } from "react";

import { remainingSeconds } from "@/lib/interview/machine";

/**
 * Remaining interview time, measured against the wall clock rather than
 * counted down — a throttled tab or a slow tick must not extend the interview.
 */
export function useInterviewTimer(
  startedAt: number | null,
  durationLimitSeconds: number,
  running: boolean,
): number {
  const [remaining, setRemaining] = useState(() =>
    remainingSeconds({ startedAt, durationLimitSeconds }, Date.now()),
  );

  useEffect(() => {
    const read = () =>
      setRemaining(
        remainingSeconds({ startedAt, durationLimitSeconds }, Date.now()),
      );

    read();
    if (!running || startedAt === null) return;

    const id = window.setInterval(read, 250);
    return () => window.clearInterval(id);
  }, [startedAt, durationLimitSeconds, running]);

  return remaining;
}
