import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AUTO_COOKIE } from "@/app/brake/target";
import { requireUserId } from "@/lib/auth";
import { hasUsedBrake } from "@/lib/brakeUsed";
import { getGoal } from "@/lib/goal";
import { readPlace } from "@/lib/place";
import { CountdownScreen } from "./CountdownScreen";

export const metadata: Metadata = { title: "오늘 밤" };

/**
 * S2 남은 수면시간 카운트다운.
 * 잠금화면 위젯·Live Activity 대신 웹 화면으로 먼저 검증한다 (decisions.md D3).
 */
export default async function CountdownPage() {
  await requireUserId();
  const [goal, used, jar] = await Promise.all([getGoal(), hasUsedBrake(), cookies()]);
  if (!goal) redirect("/goal");

  const android = readPlace((await headers()).get("user-agent")) === "android";
  return <CountdownScreen goal={goal} used={used} auto={jar.has(AUTO_COOKIE)} android={android} />;
}
