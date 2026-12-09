import { getUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { GoalForm } from "./GoalForm";

export default async function GoalPage() {
  // 이미 목표가 있으면 그 값을 채워서 보여 준다 (다시 고칠 때)
  const goal = (await getUserId()) ? await getGoal() : null;

  return (
    <div className="page">
      <h1>
        몇 시에 일어나고,
        <br />
        최소 몇 시간은 자야 해요?
      </h1>
      <p className="muted">가입 없이 바로 시작해요. 적은 내용은 나만 볼 수 있어요.</p>
      <GoalForm initial={goal ?? { wakeTime: "07:00", minSleepMinutes: 360 }} />
    </div>
  );
}
