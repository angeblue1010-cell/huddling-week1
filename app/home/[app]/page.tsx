import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { ICON_NAME, homeHref, isIconApp, manifestHref, readIconGoal } from "@/lib/homeIcon";
import { readPlace } from "@/lib/place";
import { HomeIconScreen } from "./HomeIconScreen";

/** 이 화면에서 '홈 화면에 추가'를 누르면 자랏이 아니라 이 앱의 아이콘이 생긴다 */
export async function generateMetadata({ params, searchParams }: PageProps<"/home/[app]">): Promise<Metadata> {
  const { app } = await params;
  const { wake, sleep } = await searchParams;
  const goal = readIconGoal(wake, sleep);
  if (!isIconApp(app) || !goal) return {};
  return {
    title: "홈 화면에 두기",
    robots: { index: false },
    appleWebApp: { title: ICON_NAME[app] },
    icons: { icon: "/icon.svg", apple: { url: `/icons/${app}-180.png`, sizes: "180x180" } },
    manifest: manifestHref(app, goal),
  };
}

/**
 * 인스타·유튜브 자리에 둘 아이콘을 만드는 안내 (decisions.md D25).
 * 주소에 목표가 없거나 저장된 목표와 다르면, 지금 목표를 담은 주소로 다시 연다
 */
export default async function HomeIconPage({ params, searchParams }: PageProps<"/home/[app]">) {
  const { app } = await params;
  if (!isIconApp(app)) notFound();
  const { wake, sleep } = await searchParams;
  const inUrl = readIconGoal(wake, sleep);
  const saved = (await getUserId()) ? await getGoal() : null;
  const goal = saved ?? inUrl;
  if (!goal) redirect("/goal");
  if (!inUrl || homeHref(app, inUrl) !== homeHref(app, goal)) redirect(homeHref(app, goal));

  return <HomeIconScreen app={app} goal={goal} place={readPlace((await headers()).get("user-agent"))} />;
}
