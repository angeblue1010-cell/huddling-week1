/** 한국 시간 기준 지금 몇 시인지 (0~23) */
export function seoulHour(date = new Date()): number {
  const h = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23" }).format(date);
  return Number(h);
}

/** 밤 시간(22시~6시)인지. 밤에는 더 볼 화면을 보여 주지 않는다. */
export function isNight(date = new Date()): boolean {
  const h = seoulHour(date);
  return h >= 22 || h < 6;
}

/** "12월 9일 새벽 1:23" 같은 한국어 시각 */
export function formatSeoul(iso: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}
