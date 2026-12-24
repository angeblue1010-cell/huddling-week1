"use client";

import { useState } from "react";
import { dayName, type Day } from "./stats";

/** 최근 14일 방문. 막대를 누르거나 가리키면 그날 숫자가 위에 나온다. 처음에는 오늘 */
export function DayBars({ daily }: { daily: Day[] }) {
  const [at, setAt] = useState(daily.length - 1);
  const most = Math.max(1, ...daily.map((d) => d.visits));
  return (
    <>
      <div className="card-head">
        <h2 className="caption">날짜별 방문</h2>
        <span className="badge" aria-live="polite">
          {dayName(daily[at].day)} · {daily[at].visits}번
        </span>
      </div>
      <div className="stack">
        <div className="day-bars">
          {daily.map((d, i) => (
            <button key={d.day} type="button" aria-pressed={i === at} aria-label={`${dayName(d.day)} 방문 ${d.visits}번`} onClick={() => setAt(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}>
              {d.visits > 0 && <span style={{ height: `${(d.visits / most) * 100}%` }} />}
            </button>
          ))}
        </div>
        <div className="card-head caption" aria-hidden="true">
          <span>{dayName(daily[0].day)}</span>
          <span>오늘</span>
        </div>
      </div>
    </>
  );
}
