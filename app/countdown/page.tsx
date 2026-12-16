import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { Countdown } from "./Countdown";
import { CountdownNav } from "./CountdownNav";

export const metadata: Metadata = { title: "지금 자면" };

/**
 * S2 남은 수면시간 카운트다운.
 * 잠금화면 위젯·Live Activity 대신 웹 화면으로 먼저 검증한다 (decisions.md D3).
 */
export default async function CountdownPage() {
  await requireUserId();
  const goal = await getGoal();
  if (!goal) redirect("/goal");

  return (
    <div className="page center">
      <Countdown goal={goal} />
      <CountdownNav />
    </div>
  );
}
