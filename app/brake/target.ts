import type { BrakeApp } from "./actions";

export const APP_LABEL: Record<BrakeApp, string> = { instagram: "인스타그램", youtube: "유튜브", other: "앱" };
const APP_SCHEME: Record<BrakeApp, string | null> = { instagram: "instagram://", youtube: "youtube://", other: null };

/**
 * '그래도 열기'가 여는 주소. 단축어 자동화에서 열렸을 때는 '통과' 단축어를 거쳐 앱을 연다
 * (바로 앱을 열면 자동화가 다시 3초 화면을 띄운다). 열 앱을 모르면 null.
 */
export function openTarget(app: BrakeApp, viaShortcut: boolean): string | null {
  if (viaShortcut) {
    return `shortcuts://run-shortcut?name=${encodeURIComponent("새벽 제동 통과")}&input=text&text=${app}`;
  }
  return APP_SCHEME[app];
}
