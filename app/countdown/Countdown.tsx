"use client";

import { useEffect, useState } from "react";
import { formatClock, formatDuration, formatKoreanTime, deadlineHHMM, sleepStatus, type Goal } from "@/lib/sleep";

/** S2: 1초마다 남은 수면시간과 마지노선까지 남은 시간을 다시 계산한다. */
export function Countdown({ goal }: { goal: Goal }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // 첫 화면은 서버와 브라우저 시각이 다를 수 있어 숫자를 비워 둔다
  if (!now) return <div className="countdown" aria-busy="true" />;

  const s = sleepStatus(goal, now);
  const over = s.msToDeadline < 0;

  return (
    <div className={`countdown ${over ? "over" : ""}`}>
      <p className="muted">지금 자면</p>
      <p className="huge" aria-live="off">
        {formatDuration(s.sleepLeftMinutes)}
      </p>
      <p className="muted">잘 수 있어요 · {formatKoreanTime(goal.wakeTime)} 기상</p>

      <div className="card deadline">
        {over ? (
          <>
            <p className="muted">마지노선 {formatKoreanTime(deadlineHHMM(goal))}을</p>
            <p className="big warn">{formatDuration(Math.floor(-s.msToDeadline / 60000))} 넘었어요</p>
            <p className="muted">지금 누워도 최소 {formatDuration(goal.minSleepMinutes)}은 못 채워요.</p>
          </>
        ) : (
          <>
            <p className="muted">마지노선 {formatKoreanTime(deadlineHHMM(goal))}까지</p>
            <p className="big">{formatClock(s.msToDeadline)}</p>
          </>
        )}
      </div>
    </div>
  );
}
