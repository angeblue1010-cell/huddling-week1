import { ringSegments } from "./ring";

/**
 * 자랏 심볼: 세 칸으로 나뉜 원 = 3초. 한 칸이 1초다.
 * 앱 안에서는 색 없이 밝기로만 켠다(주색은 핵심 버튼 바탕에만). 앱 아이콘(app/icon.svg)만 첫 칸이 민트다.
 */
const SMALL = ringSegments(50, 50, 36, 32);
const MEDIUM = ringSegments(50, 50, 38, 26);
const LARGE = ringSegments(50, 50, 40, 22);

export function Symbol({ size = 24, lit = 1, label }: { size?: number; lit?: number; label?: string }) {
  // 작을수록 선을 굵게, 칸 사이를 넓게 보정한다 (작은 크기에서도 세 칸이 떨어져 보이게)
  const [arcs, stroke] = size <= 24 ? [SMALL, 13] : size <= 48 ? [MEDIUM, 10] : [LARGE, 8];
  return (
    <svg
      className="symbol"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {arcs.map((d, i) => (
        <path key={d} d={d} className={i < lit ? "on" : undefined} fill="none" strokeWidth={stroke} strokeLinecap="round" />
      ))}
    </svg>
  );
}
