import type { Metadata } from "next";
import { getUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import type { Goal } from "@/lib/sleep";
import { Brake } from "./Brake";
import { BrakeLoadError, BrakeNoGoal } from "./BrakeStates";
import { openTarget } from "./target";
import type { BrakeApp } from "./actions";

export const metadata: Metadata = { title: "3초 멈춤" };

/**
 * S3 3초 멈춤 브레이크.
 * iOS 단축어 자동화가 인스타·유튜브를 열 때 이 화면을 먼저 띄운다 (docs/shortcuts.md).
 * 예: /brake?app=instagram&via=shortcut · 먼저 보기는 /brake?app=instagram&try=1
 * 목표가 없거나(권한 없음 포함) 불러오지 못해도 목표 정하기로 튕기지 않는다: 안내와 함께 앱을 열 길을 남긴다.
 */
export default async function BrakePage({ searchParams }: PageProps<"/brake">) {
  const params = await searchParams;
  const appParam = typeof params.app === "string" ? params.app : "other";
  const app: BrakeApp = appParam === "instagram" || appParam === "youtube" ? appParam : "other";
  const viaShortcut = params.via === "shortcut";
  // '3초 화면 먼저 보기'(설정 안내에서 온다): 기록하지 않고, 끝나면 안내로 돌아간다
  const trying = params.try === "1";
  const target = openTarget(app, viaShortcut);
  const open = target && !trying ? { href: target, label: "그래도 열기" } : undefined;

  if (!(await getUserId())) return <BrakeNoGoal open={open} />;

  let goal: Goal | null;
  try {
    goal = await getGoal();
  } catch {
    return <BrakeLoadError retryHref={`/brake?app=${app}${viaShortcut ? "&via=shortcut" : ""}`} open={open} />;
  }
  if (!goal) return <BrakeNoGoal open={open} />;

  return <Brake goal={goal} app={app} viaShortcut={viaShortcut} preview={trying} exit={trying ? "/setup" : undefined} />;
}
