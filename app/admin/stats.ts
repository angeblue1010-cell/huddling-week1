/** 관리자 화면(/admin)이 쓰는 이름과 숫자 모양 (docs/decisions.md D26) */

/** 들어온 기기에 주는 표. 값은 숫자를 읽는 데만 쓰인다 */
export const ADMIN_COOKIE = "jarat-admin";
/** 이 기기에서 들어간 방문은 세지 않는다 */
export const MINE_COOKIE = "jarat-mine";

export type Day = { day: string; visits: number; holds: number; opens: number };

/** supabase/migrations/0005_admin.sql 의 private.admin_numbers 가 주는 모양 */
export type Stats = {
  today: string;
  visits: number;
  sources: { source: string; visits: number }[];
  goals: number;
  people: number;
  holds: number;
  opens: number;
  daily: Day[];
};

export const RANGES = [
  { key: "today", label: "오늘", days: 1 },
  { key: "week", label: "7일", days: 7 },
  { key: "all", label: "전체", days: null },
] as const;

export type Range = (typeof RANGES)[number]["key"];

/** ?range= 값. 없거나 모르는 값이면 7일 */
export function readRange(value: unknown): Range {
  return RANGES.find((r) => r.key === value)?.key ?? "week";
}

const CHANNELS = ["instagram", "threads", "youtube"];
const NAMES: Record<string, string> = {
  instagram: "인스타그램",
  threads: "스레드",
  youtube: "유튜브",
  direct: "표시 없음",
  other: "그 밖",
};

/** 올려 둔 세 채널은 0번이어도 보여 준다. 많이 온 순서로 */
export function channelRows(sources: Stats["sources"]) {
  const counts = new Map(CHANNELS.map((c) => [c, 0]));
  for (const { source, visits } of sources) counts.set(source, visits);
  return [...counts].map(([source, visits]) => ({ source, name: NAMES[source] ?? source, visits })).sort((a, b) => b.visits - a.visits);
}

/** "2026-12-25" → "12월 25일" */
export function dayName(day: string) {
  const [, m, d] = day.split("-").map(Number);
  return `${m}월 ${d}일`;
}
