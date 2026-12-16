import { ringSegments } from "./ring";

const SEGMENTS = ringSegments(100, 100, 92, 14);

type Mode = "live" | "done" | "demo";

/**
 * 3초 고리(큰 버전). 칸마다 1초 동안 차오른다 (globals.css .dial-fill).
 * live: 브레이크 화면. started(차오르기 시작한 칸 수)가 1초마다 하나씩 는다
 * done: 차오르는 움직임 없이 started 칸만큼 찬 상태 (결과 화면, 실험실)
 * demo: 랜딩 미리보기에서 세 칸이 차고 버튼이 켜지는 6초를 되풀이한다
 */
export function Dial({ mode = "live", started = 3 }: { mode?: Mode; started?: number }) {
  return (
    <svg className={`dial ${mode}`} viewBox="0 0 200 200" aria-hidden="true">
      {SEGMENTS.map((d) => (
        <path key={`track-${d}`} d={d} className="dial-track" />
      ))}
      {SEGMENTS.map((d, i) =>
        i < started ? <path key={`fill-${d}`} d={d} pathLength={1} className={`dial-fill f${i}`} /> : null,
      )}
    </svg>
  );
}
