/**
 * 자랏 심볼: 세 칸으로 나뉜 원 = 3초. 한 칸이 1초다.
 * 앱 안에서는 색 없이 밝기로만 켠다(주색은 핵심 버튼 바탕에만). 앱 아이콘(app/icon.svg)만 첫 칸이 민트다.
 */
const ARCS = [
  "M56.25 14.55 A36 36 0 0 1 83.83 62.31",
  "M77.58 73.14 A36 36 0 0 1 22.42 73.14",
  "M16.17 62.31 A36 36 0 0 1 43.75 14.55",
];

export function Symbol({ size = 24, lit = 1, label }: { size?: number; lit?: number; label?: string }) {
  // 작을수록 선을 굵게 보정한다 (브랜드 캔버스 05 아이콘과 같은 규칙)
  const stroke = size <= 24 ? 14 : size <= 48 ? 11 : 9;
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
      {ARCS.map((d, i) => (
        <path key={d} d={d} className={i < lit ? "on" : undefined} fill="none" strokeWidth={stroke} strokeLinecap="round" />
      ))}
    </svg>
  );
}
