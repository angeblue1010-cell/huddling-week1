import { formatKoreanTime, toHHMM } from "@/lib/sleep";
import { Clock, KoreanTime } from "./Duration";

/** day: 마지노선 시각이 바로 위 큰 숫자로 이미 나와 있을 때. 표시에는 이름만 쓴다 */
type Live = { mode: "live"; now: Date; deadline: Date; wake: Date; day?: boolean };
type Part = { kind: "buffer" | "sleep" | "missed"; size: number };
type End = { name: string; time: string };

const clock = (d: Date) => toHHMM(d.getHours() * 60 + d.getMinutes());

/**
 * 밤 타임라인 한 줄: 지금 → 마지노선(남은 여유, 옅게) → 기상(지켜야 할 잠, 꽉 찬 막대).
 * 마지노선을 넘기면 놓친 시간(마지노선 → 지금)을 빗금으로 그린다.
 */
export function NightBar({ now, deadline, wake, day }: Live) {
  const over = now.getTime() > deadline.getTime();
  const from = over ? deadline : now;
  const mid = over ? now : deadline;
  const at = (mid.getTime() - from.getTime()) / (wake.getTime() - from.getTime());
  const parts: Part[] = [
    { kind: over ? "missed" : "buffer", size: at },
    { kind: "sleep", size: 1 - at },
  ];
  const mark = over
    ? { at, label: `지금 ${formatKoreanTime(clock(now))}`, tick: true }
    : { at, label: day ? "마지노선" : `마지노선 ${formatKoreanTime(clock(deadline))}`, tick: true };
  const start: End = over
    ? { name: "마지노선", time: formatKoreanTime(clock(deadline)) }
    : { name: "지금", time: formatKoreanTime(clock(now)) };
  const end: End = { name: "기상", time: formatKoreanTime(clock(wake)) };

  // 표시가 끝에 가까우면 글자를 안쪽으로 붙여 화면 밖으로 나가지 않게 한다
  const align = mark.at < 0.22 ? "start" : mark.at > 0.78 ? "end" : "center";

  return (
    <div className="nightbar">
      <div
        className="nb-mark"
        data-align={align}
        data-tick={mark.tick ? "" : undefined}
        style={{ left: `${(mark.at * 100).toFixed(2)}%` }}
      >
        <span className="nb-label">
          <Clock text={mark.label} />
        </span>
      </div>
      <div className="nb-track">
        {parts.map((p) => (
          <span key={p.kind} className={`nb-part ${p.kind}`} style={{ flexGrow: p.size }} />
        ))}
      </div>
      <div className="nb-ends">
        <span>
          <small>{start.name}</small>
          <span>
            <KoreanTime text={start.time} />
          </span>
        </span>
        <span>
          <small>{end.name}</small>
          <span>
            <KoreanTime text={end.time} />
          </span>
        </span>
      </div>
    </div>
  );
}
