"use client";

import { useEffect } from "react";
import { sleepStatus, type Goal } from "@/lib/sleep";

const STALE_MS = 10 * 60 * 1000; // 10분

/**
 * 3초 화면과 "잘 자요." 화면은 그 순간만을 위한 것이다. 사파리 탭에 남아 있다가 한참 뒤에 다시 보이면
 * 지금 볼 화면으로 바꾼다: 아침·낮이면 이번 주 기록, 아직 밤이면 카운트다운.
 */
export function useStaleReturn(goal: Goal, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let leftAt = 0;
    const onChange = () => {
      if (document.visibilityState === "hidden") {
        leftAt = Date.now();
      } else if (leftAt && Date.now() - leftAt > STALE_MS) {
        window.location.replace(sleepStatus(goal).day ? "/week" : "/countdown");
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [goal, enabled]);
}
