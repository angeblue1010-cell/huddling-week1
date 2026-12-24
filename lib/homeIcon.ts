import type { Goal } from "@/lib/sleep";

/**
 * 홈 화면 아이콘 (docs/decisions.md D25).
 * 아이폰은 홈 화면 아이콘의 저장 공간을 사파리와 따로 둔다. 로그인이 이어지지 않으므로 목표를 여는 주소에 담는다.
 * 담는 것은 기상 시각과 최소 수면시간뿐이다. 누구인지 알 수 있는 값은 넣지 않는다.
 */
export const ICON_APPS = ["instagram", "youtube"] as const;
export type IconApp = (typeof ICON_APPS)[number];

/** 홈 화면에서 아이콘 아래에 보이는 이름 */
export const ICON_NAME: Record<IconApp, string> = { instagram: "인스타", youtube: "유튜브" };

export const isIconApp = (value: string): value is IconApp => (ICON_APPS as readonly string[]).includes(value);

const query = (goal: Goal) => `wake=${goal.wakeTime.replace(":", "")}&sleep=${goal.minSleepMinutes}`;

/** 아이콘을 누르면 열리는 주소: /open/instagram?wake=0700&sleep=360 */
export const openHref = (app: IconApp, goal: Goal) => `/open/${app}?${query(goal)}`;
/** 안내 화면. 아이폰이 여는 주소를 못 읽고 이 화면을 저장해도 3초 화면으로 갈 수 있게 목표를 같이 담는다 */
export const homeHref = (app: IconApp, goal: Goal) => `/home/${app}?${query(goal)}`;
export const manifestHref = (app: IconApp, goal: Goal) => `/open/${app}/manifest?${query(goal)}`;

/** 주소에 담긴 목표. 목표 정하기에서 고를 수 없는 값이면 null */
export function readIconGoal(wake: unknown, sleep: unknown): Goal | null {
  if (typeof wake !== "string" || !/^([01]\d|2[0-3])[0-5]\d$/.test(wake)) return null;
  if (typeof sleep !== "string" || !/^\d{3}$/.test(sleep)) return null;
  const minSleepMinutes = Number(sleep);
  if (minSleepMinutes < 180 || minSleepMinutes > 720) return null;
  return { wakeTime: `${wake.slice(0, 2)}:${wake.slice(2)}`, minSleepMinutes };
}
