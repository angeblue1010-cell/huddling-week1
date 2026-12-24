import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import type { Goal } from "@/lib/sleep";
import { Brake } from "./Brake";
import { BrakeLoadError, BrakeNoGoal } from "./BrakeStates";
import { VIA_PARAM, isIPhone, openTarget, readVia } from "./target";
import type { BrakeApp } from "./actions";

export const metadata: Metadata = { title: "3초 멈춤" };

/**
 * S3 3초 멈춤 브레이크.
 * 카운트다운의 앱 버튼으로 오거나(/brake?app=instagram), 단축어 자동화가 앱을 열 때 먼저 띄운다(&via=jarat, docs/shortcuts.md).
 * 먼저 보기는 /brake?app=instagram&try=1
 * 목표가 없거나(권한 없음 포함) 불러오지 못해도 목표 정하기로 튕기지 않는다: 안내와 함께 앱을 열 길을 남긴다.
 */
export default async function BrakePage({ searchParams }: PageProps<"/brake">) {
  const params = await searchParams;
  const appParam = typeof params.app === "string" ? params.app : "other";
  const app: BrakeApp = appParam === "instagram" || appParam === "youtube" ? appParam : "other";
  const via = readVia(params.via);
  // '3초 화면 먼저 보기'(설정 안내에서 온다): 기록하지 않고, 끝나면 안내로 돌아간다
  const trying = params.try === "1";
  const target = openTarget(app, via, isIPhone((await headers()).get("user-agent")));
  const open = target && !trying ? { href: target, label: "그래도 열기" } : undefined;
  // 먼저 보려는 사람에게 목표부터 정하라고 하지 않는다: 예시 밤으로 눌러 보는 튜토리얼로 보낸다
  const noGoal = () => (trying ? redirect("/try") : <BrakeNoGoal open={open} />);

  if (!(await getUserId())) return noGoal();

  let goal: Goal | null;
  try {
    goal = await getGoal();
  } catch {
    return <BrakeLoadError retryHref={`/brake?app=${app}${via ? `&via=${VIA_PARAM[via]}` : ""}`} open={open} />;
  }
  if (!goal) return noGoal();

  return <Brake goal={goal} app={app} via={via} preview={trying} exit={trying ? "/setup" : undefined} />;
}
