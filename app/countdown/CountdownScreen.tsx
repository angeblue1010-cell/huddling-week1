import Link from "next/link";
import type { Goal } from "@/lib/sleep";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { Countdown } from "./Countdown";

/**
 * S2 화면 전체: 위에 기록으로 가는 링크, 가운데 카운트다운, 아래 목표 바꾸기. 실제 화면과 실험실이 같이 쓴다.
 * setup: 3초 화면을 아직 한 번도 안 쓴 사람. 목표만 정해서는 아무 일도 일어나지 않으니, 켜는 법을 핵심 버튼으로 둔다
 */
export function CountdownScreen({ goal, setup }: { goal: Goal; setup?: boolean }) {
  return (
    <div className="page docked">
      {/* 아직 안 쓴 사람은 볼 기록이 없다. 그 자리에 목표 바꾸기를 두어 아래에는 할 일 하나만 남긴다 */}
      <TopBar right={setup ? <NavLink href="/goal">목표 바꾸기</NavLink> : <NavLink href="/week">기록</NavLink>} />
      <Countdown goal={goal} />
      <div className="dock">
        {setup ? (
          <Link href="/setup" className="primary">
            3초 화면 켜기
          </Link>
        ) : (
          <Link href="/goal" className="text-button">
            목표 바꾸기
          </Link>
        )}
      </div>
    </div>
  );
}
