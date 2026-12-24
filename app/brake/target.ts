import type { BrakeApp } from "./actions";

export const APP_LABEL: Record<BrakeApp, string> = { instagram: "인스타그램", youtube: "유튜브", other: "앱" };

/** 3초 화면을 띄운 것. jarat: 자랏에서 받은 단축어, manual: 12/24 전 안내대로 직접 만든 단축어, null: 단축어 없이 연 화면 */
export type Via = "jarat" | "manual" | null;
export const readVia = (value: unknown): Via => (value === "jarat" ? "jarat" : value === "shortcut" ? "manual" : null);
export const VIA_PARAM = { jarat: "jarat", manual: "shortcut" } as const;

/** 앱을 열 때 3초 화면이 저절로 뜨는 사람 (proxy.ts가 적고, 카운트다운이 읽는다) */
export const AUTO_COOKIE = "jarat-auto";

/**
 * 자랏에서 나눠 주는 단축어 이름 (scripts/make-shortcuts.py 와 글자까지 같아야 한다). 파일은 public/shortcuts/<이름>.shortcut
 * 한글로 짓지 않는다: 파일로 받으면 자모가 풀어진 채 저장돼, 웹에서 그 이름으로 부르면 못 찾는다 (decisions.md D23)
 */
export const SHORTCUT_NAME = { instagram: "Jarat-Instagram", youtube: "Jarat-YouTube" } as const;
/** 직접 만든 단축어 이름. 이미 폰에 만든 사람이 있을 수 있어, 브랜드 이름이 바뀌어도 그대로 둔다 */
const MANUAL_SHORTCUT = "새벽 제동 통과";
const APP_SCHEME: Record<BrakeApp, string | null> = { instagram: "instagram://", youtube: "youtube://", other: null };
/** 앱 주소를 못 여는 기기(안드로이드·컴퓨터)에서는 웹으로 연다 */
const APP_WEB: Record<BrakeApp, string | null> = { instagram: "https://www.instagram.com/", youtube: "https://www.youtube.com/", other: null };
export const isIPhone = (userAgent: string | null) => /iPhone|iPad|iPod/.test(userAgent ?? "");

/**
 * '그래도 열기'가 여는 주소. 단축어가 띄운 화면이면 그 단축어를 거쳐 앱을 연다
 * (바로 앱을 열면 자동화가 다시 3초 화면을 띄운다). 열 앱을 모르면 null.
 */
export function openTarget(app: BrakeApp, via: Via, iphone: boolean): string | null {
  if (via === "jarat" && app !== "other") return runShortcut(SHORTCUT_NAME[app], "open");
  if (via === "manual") return runShortcut(MANUAL_SHORTCUT, app);
  return (iphone ? APP_SCHEME : APP_WEB)[app];
}

function runShortcut(name: string, input: string) {
  return `shortcuts://run-shortcut?name=${encodeURIComponent(name)}&input=text&text=${input}`;
}
