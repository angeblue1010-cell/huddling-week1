/** 원호 경로. 각도는 도 단위, 12시 방향이 0이고 시계 방향으로 커진다 */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  const at = (deg: number) => {
    const t = ((deg - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(t)).toFixed(2)} ${(cy + r * Math.sin(t)).toFixed(2)}`;
  };
  return `M${at(from)} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(to)}`;
}

/** 자랏 심볼의 세 칸(한 칸 = 1초). 12시에서 시작해 시계 방향으로 돈다. gap은 칸 사이 각도 */
export function ringSegments(cx: number, cy: number, r: number, gap: number): string[] {
  return [0, 1, 2].map((i) => arcPath(cx, cy, r, i * 120 + gap / 2, (i + 1) * 120 - gap / 2));
}
