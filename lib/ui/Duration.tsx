import { Fragment } from "react";

/** 372 → 6<시간>12<분>. 숫자는 크게, 단위는 작고 흐리게 (docs/design.md 5번) */
export function Duration({ minutes }: { minutes: number }) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return (
    <>
      {h > 0 && (
        <>
          {h}
          <span className="unit">시간</span>
        </>
      )}
      {(h === 0 || m > 0) && (
        <>
          {m}
          <span className="unit">분</span>
        </>
      )}
    </>
  );
}

/** "새벽 1:00" → <새벽> 1:00. 앞에 붙는 말도 단위처럼 작게 */
export function KoreanTime({ text }: { text: string }) {
  const [label, time] = text.split(" ");
  return (
    <>
      <span className="unit before">{label}</span>
      <Clock text={time} />
    </>
  );
}

/**
 * "7:00" · "11:49:06" · "마지노선 새벽 1:00": 쌍점(:)을 숫자 가운데 높이로 올린다.
 * Pretendard의 쌍점은 글줄 바닥에 앉아 있어서 숫자 사이에서 처져 보인다 (globals.css .colon)
 */
export function Clock({ text }: { text: string }) {
  return (
    <>
      {text.split(":").map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="colon">:</span>}
          {/* 맨 앞 숫자는 제 폭으로: 고정폭의 1은 왼쪽이 비어 위아래 글자와 줄이 어긋난다. 초마다 바뀌는 뒤 숫자는 고정폭 그대로 */}
          {i === 0 ? <span className="num-lead">{part}</span> : part}
        </Fragment>
      ))}
    </>
  );
}
