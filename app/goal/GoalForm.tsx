"use client";

import { useActionState, useState } from "react";
import { saveGoal, type GoalState } from "./actions";
import { deadlineHHMM, formatDuration, formatKoreanTime } from "@/lib/sleep";
import { SubmitButton } from "@/lib/ui/SubmitButton";
import { KoreanTime } from "@/lib/ui/Duration";

const SLEEP_OPTIONS = Array.from({ length: 11 }, (_, i) => 240 + i * 30); // 4시간 ~ 9시간

export function GoalForm({ initial }: { initial: { wakeTime: string; minSleepMinutes: number } }) {
  const [state, action] = useActionState<GoalState, FormData>(saveGoal, {});
  const [wakeTime, setWakeTime] = useState(initial.wakeTime);
  const [minSleep, setMinSleep] = useState(initial.minSleepMinutes);
  const deadline = deadlineHHMM({ wakeTime, minSleepMinutes: minSleep });

  return (
    <form action={action}>
      <div className="field">
        <label htmlFor="wake_time" className="caption">
          기상 시각
        </label>
        <input id="wake_time" name="wake_time" type="time" required value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="min_sleep_minutes" className="caption">
          최소 수면시간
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
      </div>

      <section className="card" aria-live="polite">
        <p className="caption">마지노선</p>
        <p className="figure">{wakeTime ? <KoreanTime text={formatKoreanTime(deadline)} /> : "—"}</p>
        <p className="caption">이때 누워야 {formatDuration(minSleep)} 자.</p>
      </section>

      <div className="actions">
        <SubmitButton pendingText="저장하는 중…">이대로 시작</SubmitButton>
        {state.error && <p className="error">{state.error}</p>}
      </div>
    </form>
  );
}
