import { redirect } from "next/navigation";
import Link from "next/link";
import { requireUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { Countdown } from "./Countdown";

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
      <nav className="quiet-links">
        <Link href="/week">주간 기록</Link>
        <Link href="/goal">목표 바꾸기</Link>
      </nav>
    </div>
  );
}
