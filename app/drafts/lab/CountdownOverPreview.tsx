"use client";

import { useState } from "react";
import { CountdownScreen } from "@/app/countdown/CountdownScreen";
import { toHHMM } from "@/lib/sleep";

/** 마지노선을 1시간 넘긴 상태를 보려고: 지금부터 5시간 뒤 기상, 최소 6시간 → 마지노선은 1시간 전 */
export function CountdownOverPreview() {
  const [goal] = useState(() => {
    const now = new Date();
    return { wakeTime: toHHMM(now.getHours() * 60 + now.getMinutes() + 300), minSleepMinutes: 360 };
  });
  return <CountdownScreen goal={goal} />;
}
