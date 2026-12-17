import type { Goal } from "@/lib/sleep";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { GoalForm } from "./GoalForm";

/** S1 화면 전체. goal이 있으면 고치는 중: 그 값을 채우고, 그만두면 카운트다운으로 돌아간다. 실제 화면과 실험실이 같이 쓴다 */
export function GoalScreen({ goal }: { goal: Goal | null }) {
  return (
    <div className="page docked">
      <TopBar
        right={
          goal ? (
            <NavLink href="/countdown" icon="none">
              닫기
            </NavLink>
          ) : null
        }
      />
      <header className="intro rise">
        <h1 className="title">몇 시에 일어나세요?</h1>
        {/* 이미 쓰는 사람에게 가입 안내를 다시 하지 않는다 */}
        <p className="body">{goal ? "바꾸면 바로 적용돼요." : "가입 없이, 나만 볼 수 있어요."}</p>
      </header>
      <GoalForm initial={goal ?? { wakeTime: "07:00", minSleepMinutes: 360 }} editing={goal !== null} />
    </div>
  );
}
