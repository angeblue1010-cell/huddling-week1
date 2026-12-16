import Link from "next/link";
import type { Goal } from "@/lib/sleep";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { Countdown } from "./Countdown";

/** S2 화면 전체: 위에 기록으로 가는 링크, 가운데 카운트다운, 아래 목표 바꾸기. 실제 화면과 실험실이 같이 쓴다 */
export function CountdownScreen({ goal }: { goal: Goal }) {
  return (
    <div className="page docked">
      <TopBar right={<NavLink href="/week">기록</NavLink>} />
      <Countdown goal={goal} />
      <div className="dock">
        <Link href="/goal" className="text-button">
          목표 바꾸기
        </Link>
      </div>
    </div>
  );
}
