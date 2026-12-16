"use client";

import { useEffect, useState } from "react";
import { formatClock, formatDuration, formatKoreanTime, deadlineHHMM, sleepStatus, type Goal } from "@/lib/sleep";
import { Duration } from "@/lib/ui/Duration";

/** S2: 1초마다 남은 수면시간과 마지노선까지 남은 시간을 다시 계산한다. */
export function Countdown({ goal }: { goal: Goal }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // 첫 화면은 서버와 브라우저 시각이 다를 수 있어 숫자를 비워 둔다
  if (!now) return <div className="grow" aria-busy="true" />;

  const s = sleepStatus(goal, now);
  const over = s.msToDeadline < 0;
  const deadline = formatKoreanTime(deadlineHHMM(goal));

  // 마지노선을 넘겨도 색은 바꾸지 않는다: 숫자를 흐리게 하고 문장으로 알린다 (design.md 화면 패턴 4)
  return (
    <div className="grow stack rise">
      <p className="caption">지금 자면</p>
      <p className={over ? "display dim" : "display"} aria-live="off">
        <Duration minutes={s.sleepLeftMinutes} />
      </p>
      <p className="caption">잘 수 있어 · {formatKoreanTime(goal.wakeTime)} 기상</p>

      <section className="card centered countdown-card">
        {over ? (
          <>
            <p className="caption">마지노선 {deadline}</p>
            <p className="heading">벌써 {formatDuration(Math.floor(-s.msToDeadline / 60000))} 지났어.</p>
            <p className="caption">지금 누워도 최소 {formatDuration(goal.minSleepMinutes)}은 못 채워.</p>
          </>
        ) : (
          <>
            <p className="caption">마지노선 {deadline}까지</p>
            <p className="figure">{formatClock(s.msToDeadline)}</p>
          </>
        )}
      </section>
    </div>
  );
}
