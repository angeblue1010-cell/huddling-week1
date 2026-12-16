import type { Metadata } from "next";
import { getUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { GoalForm } from "./GoalForm";

export const metadata: Metadata = { title: "목표 정하기" };

export default async function GoalPage() {
  // 이미 목표가 있으면 그 값을 채워서 보여 준다 (다시 고칠 때)
  const goal = (await getUserId()) ? await getGoal() : null;

  return (
    <div className="page rise">
      <header className="intro">
        <h1 className="title">몇 시에 일어나?</h1>
        <p className="body">가입 없이, 나만 봐.</p>
      </header>
      <GoalForm initial={goal ?? { wakeTime: "07:00", minSleepMinutes: 360 }} />
    </div>
  );
}
