"use client";

import { useEffect, useState } from "react";
import { formatClock, formatDuration, formatKoreanTime, deadlineHHMM, sleepStatus, type Goal } from "@/lib/sleep";
import { Clock, Duration } from "@/lib/ui/Duration";
import { NightBar } from "@/lib/ui/NightBar";
import { CountdownSkeleton } from "./CountdownSkeleton";

/** S2: 1초마다 남은 수면시간과 마지노선까지 남은 시간을 다시 계산한다. */
export function Countdown({ goal }: { goal: Goal }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // 첫 화면은 서버와 브라우저 시각이 다를 수 있어 숫자 자리에 옅은 덩어리만 둔다 (불러오는 중과 같은 모양)
  if (!now) return <CountdownSkeleton />;

  const s = sleepStatus(goal, now);
  const over = s.msToDeadline < 0;

  // 마지노선을 넘겨도 색은 바꾸지 않는다: 숫자를 흐리게 하고, 놓친 시간은 빗금, 문장으로 알린다 (design.md 화면 패턴 4)
  return (
    <div className="countdown rise">
      <section className="hero-num" aria-live="off">
        <p className="eyebrow">지금 자면</p>
        <p className={over ? "display dim" : "display"}>
          <Duration minutes={s.sleepLeftMinutes} />
        </p>
        <p className="lead">{over ? "밖에 못 자요." : "잘 수 있어요."}</p>
      </section>

      <section className="card timeline-card">
        {over ? (
          <div className="intro">
            <p className="caption">
              <Clock text={`마지노선 ${formatKoreanTime(deadlineHHMM(goal))}`} />
            </p>
            <p className="heading">벌써 {formatDuration(Math.floor(-s.msToDeadline / 60000))} 지났어요.</p>
            <p className="caption">지금이라도 누워요.</p>
          </div>
        ) : (
          <div className="intro">
            <p className="caption">마지노선까지</p>
            <p className="figure">
              <Clock text={formatClock(s.msToDeadline)} />
            </p>
          </div>
        )}
        <NightBar mode="live" now={now} deadline={s.deadline} wake={s.wake} />
      </section>
    </div>
  );
}
