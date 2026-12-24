import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { BrakeNoGoal } from "@/app/brake/BrakeStates";
import { isIPhone, openTarget } from "@/app/brake/target";
import { ICON_NAME, isIconApp, readIconGoal } from "@/lib/homeIcon";
import { IconBrake } from "./IconBrake";

export async function generateMetadata({ params }: PageProps<"/open/[app]">): Promise<Metadata> {
  const { app } = await params;
  return { title: "3초 멈춤", robots: { index: false }, appleWebApp: { title: isIconApp(app) ? ICON_NAME[app] : "자랏" } };
}

/**
 * 홈 화면 아이콘을 누르면 열리는 3초 화면. 로그인도 데이터베이스도 쓰지 않는다: 목표는 주소에서 읽는다 (lib/homeIcon.ts).
 * proxy.ts도 이 주소에서는 로그인을 새로 고치지 않는다
 */
export default async function OpenPage({ params, searchParams }: PageProps<"/open/[app]">) {
  const { app } = await params;
  if (!isIconApp(app)) notFound();
  const { wake, sleep } = await searchParams;
  const goal = readIconGoal(wake, sleep);
  if (goal) return <IconBrake goal={goal} app={app} />;

  const href = openTarget(app, null, isIPhone((await headers()).get("user-agent")));
  return <BrakeNoGoal open={href ? { href, label: "그래도 열기" } : undefined} />;
}
