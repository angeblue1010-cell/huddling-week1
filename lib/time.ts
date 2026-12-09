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

const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000; // 한국은 서머타임이 없어 +9시간 고정

/**
 * 걱정을 내려놓은 시각 뒤에 오는 "HH:MM"(한국 시간)을 실제 시각으로 바꾼다.
 * 예: 밤 11:50에 내려놓고 "23:55"를 적으면 같은 날 11:55,
 *     "00:05"를 적으면 내려놓은 시각보다 앞이므로 다음 날 0:05로 본다.
 */
export function sleptAtFrom(createdIso: string, hhmm: string): Date | null {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!m) return null;
  const created = new Date(createdIso);
  const seoul = new Date(created.getTime() + SEOUL_OFFSET_MS);
  const candidate = new Date(
    Date.UTC(seoul.getUTCFullYear(), seoul.getUTCMonth(), seoul.getUTCDate(), Number(m[1]), Number(m[2])) - SEOUL_OFFSET_MS,
  );
  if (candidate < created) candidate.setUTCDate(candidate.getUTCDate() + 1);
  return candidate;
}
