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
      {time}
    </>
  );
}
