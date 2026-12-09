"use client";

import { useActionState, useState } from "react";
import { saveGoal, type GoalState } from "./actions";
import { deadlineHHMM, formatDuration, formatKoreanTime } from "@/lib/sleep";
import { SubmitButton } from "@/lib/ui/SubmitButton";

const SLEEP_OPTIONS = Array.from({ length: 11 }, (_, i) => 240 + i * 30); // 4시간 ~ 9시간

export function GoalForm({ initial }: { initial: { wakeTime: string; minSleepMinutes: number } }) {
  const [state, action] = useActionState<GoalState, FormData>(saveGoal, {});
  const [wakeTime, setWakeTime] = useState(initial.wakeTime);
  const [minSleep, setMinSleep] = useState(initial.minSleepMinutes);
  const deadline = deadlineHHMM({ wakeTime, minSleepMinutes: minSleep });

  return (
    <form action={action}>
      <label htmlFor="wake_time" className="muted">
        내일 몇 시에 일어나요?
      </label>
      <input id="wake_time" name="wake_time" type="time" required value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />

      <label htmlFor="min_sleep_minutes" className="muted">
        최소 몇 시간은 자야 버틸 수 있어요?
      </label>
      <select
        id="min_sleep_minutes"
        name="min_sleep_minutes"
        value={minSleep}
        onChange={(e) => setMinSleep(Number(e.target.value))}
      >
        {SLEEP_OPTIONS.map((m) => (
          <option key={m} value={m}>
            {formatDuration(m)}
          </option>
        ))}
      </select>

      <div className="card deadline" aria-live="polite">
        <p className="muted">마지노선</p>
        <p className="big">{wakeTime ? formatKoreanTime(deadline) : "—"}</p>
        <p className="muted">늦어도 이때 누우면 {formatDuration(minSleep)}은 잘 수 있어요.</p>
      </div>

      <SubmitButton pendingText="저장하는 중…">이대로 시작하기</SubmitButton>
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
