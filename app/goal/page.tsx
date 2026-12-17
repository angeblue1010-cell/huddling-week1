import type { Metadata } from "next";
import { getUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { GoalForm } from "./GoalForm";

export const metadata: Metadata = { title: "목표 정하기" };

export default async function GoalPage() {
  // 이미 목표가 있으면 그 값을 채워서 보여 준다 (다시 고칠 때). 고치다 그만두면 카운트다운으로 돌아간다
  const goal = (await getUserId()) ? await getGoal() : null;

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
        <p className="body">가입 없이, 나만 볼 수 있어요.</p>
      </header>
      <GoalForm initial={goal ?? { wakeTime: "07:00", minSleepMinutes: 360 }} />
    </div>
  );
}
