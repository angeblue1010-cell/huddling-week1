/** 체크 표시. 지킨 밤·폰 내려놓기 버튼·결과 화면이 같이 쓴다. pathLength=1: 결과 화면에서 한 획으로 그려진다 (globals.css check-draw) */
export function Check({ size = 24, weight = 3 }: { size?: number; weight?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5 L10 17.5 L19.5 7" pathLength={1} fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
