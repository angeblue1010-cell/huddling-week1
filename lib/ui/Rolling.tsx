"use client";

import { useState } from "react";
import { formatDuration, formatKoreanTime, toMinutes } from "@/lib/sleep";

type Dir = "up" | "down";

/**
 * 바뀐 방향. 늘면 up, 줄면 down.
 * wrap: 시각처럼 한 바퀴 도는 값의 둘레(분). 자정을 넘어도 방향이 뒤집히지 않는다 (밤 11:45 → 밤 12:00 은 '늘었다')
 */
function useDir(value: number, wrap?: number): Dir {
  const [prev, setPrev] = useState(value);
  const [dir, setDir] = useState<Dir>("up");
  if (prev !== value) {
    let d = value - prev;
    if (wrap) d = (((d % wrap) + wrap * 1.5) % wrap) - wrap / 2;
    setPrev(value);
    setDir(d > 0 ? "up" : "down");
  }
  return dir;
}

/** 글자 한 자리. 바뀌면 새 글자가 굴러 들어오고 있던 글자는 같은 쪽으로 밀려 나간다 (globals.css .slot) */
function Slot({ text, dir }: { text: string; dir: Dir }) {
  const [now, setNow] = useState(text);
  const [old, setOld] = useState<string | null>(null);
  if (now !== text) {
    setOld(now);
    setNow(text);
  }
  return (
    <span className="slot">
      <span key={text} className={old === null ? undefined : `slot-in ${dir}`}>
        {text}
      </span>
      {old !== null && (
        <span key={`${old}-${text}`} className={`slot-out ${dir}`} aria-hidden="true" onAnimationEnd={() => setOld(null)}>
          {old}
        </span>
      )}
    </span>
  );
}

/** 숫자는 오른쪽 자리부터 맞춘다: 9 → 10 이 되어도 끝자리끼리 이어진다 */
function Digits({ text, dir }: { text: string; dir: Dir }) {
  return [...text].map((ch, i) => <Slot key={text.length - i} text={ch} dir={dir} />);
}

/** "새벽 1:00". 모양은 Duration.tsx의 KoreanTime과 같고, 바뀐 자리만 굴러간다 */
export function RollingTime({ hhmm }: { hhmm: string }) {
  const dir = useDir(toMinutes(hhmm), 1440);
  const full = formatKoreanTime(hhmm);
  const [label, time] = full.split(" ");
  const [h, m] = time.split(":");
  return (
    <>
      <span className="sr">{full}</span>
      <span aria-hidden="true">
        <span className="unit before">
          <Slot text={label} dir={dir} />
        </span>
        <span className="num-lead">
          <Digits text={h} dir={dir} />
        </span>
        <span className="colon">:</span>
        <Digits text={m} dir={dir} />
      </span>
    </>
  );
}

/** "6시간 30분". 모양은 Duration.tsx의 Duration과 같다 */
export function RollingDuration({ minutes }: { minutes: number }) {
  const dir = useDir(minutes);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return (
    <>
      <span className="sr">{formatDuration(minutes)}</span>
      <span aria-hidden="true">
        <Digits text={String(h)} dir={dir} />
        <span className="unit">시간</span>
        {m > 0 && (
          <>
            <Digits text={String(m)} dir={dir} />
            <span className="unit">분</span>
          </>
        )}
      </span>
    </>
  );
}
