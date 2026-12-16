import { formatDuration, formatKoreanTime, toHHMM } from "@/lib/sleep";
import { KoreanTime } from "./Duration";

type Plan = { mode: "plan"; deadline: string; wake: string; minSleepMinutes: number };
type Live = { mode: "live"; now: Date; deadline: Date; wake: Date };
type Part = { kind: "buffer" | "sleep" | "missed"; size: number };
type End = { name: string; time: string };

const clock = (d: Date) => toHHMM(d.getHours() * 60 + d.getMinutes());

/**
 * 밤 타임라인 한 줄. 지켜야 할 잠(→ 기상)은 꽉 찬 막대로 그린다.
 * plan: 목표 화면. 마지노선 → 기상 = 최소 수면시간
 * live: 카운트다운. 지금 → 마지노선(남은 여유, 옅게) → 기상. 마지노선을 넘기면 놓친 시간은 빗금
 */
export function NightBar(props: Plan | Live) {
  let parts: Part[];
  let mark: { at: number; label: string; tick: boolean };
  let start: End;
  let end: End;

  if (props.mode === "plan") {
    parts = [{ kind: "sleep", size: 1 }];
    mark = { at: 0.5, label: `최소 ${formatDuration(props.minSleepMinutes)}`, tick: false };
    start = { name: "마지노선", time: formatKoreanTime(props.deadline) };
    end = { name: "기상", time: formatKoreanTime(props.wake) };
  } else {
    const { now, deadline, wake } = props;
    const over = now.getTime() > deadline.getTime();
    const from = over ? deadline : now;
    const mid = over ? now : deadline;
    const at = (mid.getTime() - from.getTime()) / (wake.getTime() - from.getTime());
    parts = [
      { kind: over ? "missed" : "buffer", size: at },
      { kind: "sleep", size: 1 - at },
    ];
    mark = over
      ? { at, label: `지금 ${formatKoreanTime(clock(now))}`, tick: true }
      : { at, label: `마지노선 ${formatKoreanTime(clock(deadline))}`, tick: true };
    start = over ? { name: "마지노선", time: formatKoreanTime(clock(deadline)) } : { name: "지금", time: formatKoreanTime(clock(now)) };
    end = { name: "기상", time: formatKoreanTime(clock(wake)) };
  }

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
        <span className="nb-label">{mark.label}</span>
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
