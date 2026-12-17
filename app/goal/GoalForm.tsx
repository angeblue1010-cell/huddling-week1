"use client";

import { useActionState, useRef, useState } from "react";
import { saveGoal, type GoalState } from "./actions";
import { deadlineHHMM, formatDuration, formatKoreanTime, toHHMM, toMinutes } from "@/lib/sleep";
import { SubmitButton } from "@/lib/ui/SubmitButton";
import { Duration, KoreanTime } from "@/lib/ui/Duration";

const WAKE_STEP = 15; // 기상 시각은 15분씩
const SLEEP_STEP = 30; // 최소 수면시간은 30분씩, 4~9시간
const SLEEP_MIN = 240;
const SLEEP_MAX = 540;

export function GoalForm({ initial }: { initial: { wakeTime: string; minSleepMinutes: number } }) {
  const [state, action] = useActionState<GoalState, FormData>(saveGoal, {});
  const [wakeTime, setWakeTime] = useState(initial.wakeTime);
  const [minSleep, setMinSleep] = useState(initial.minSleepMinutes);
  const timeInput = useRef<HTMLInputElement>(null);
  const deadline = deadlineHHMM({ wakeTime, minSleepMinutes: minSleep });

  const shiftWake = (d: number) => setWakeTime((t) => toHHMM(toMinutes(t) + d));
  const shiftSleep = (d: number) => setMinSleep((m) => Math.min(SLEEP_MAX, Math.max(SLEEP_MIN, m + d)));

  // 시각을 누르면 기기의 시간 고르기 창을 연다 (iOS는 휠). 지원하지 않으면 그냥 입력칸에 포커스된다
  function openPicker() {
    const el = timeInput.current as (HTMLInputElement & { showPicker?: () => void }) | null;
    try {
      el?.showPicker?.();
    } catch {
      /* 사용자가 직접 누르지 않은 경우 등: 무시 */
    }
  }

  return (
    <form action={action} className="goal-form">
      {/* 정할 것 둘은 카드 하나에 줄 둘로 묶는다 */}
      <section className="card inputs rise">
        <div className="stepper">
          <StepButton label="15분 빠르게" onClick={() => shiftWake(-WAKE_STEP)} sign="minus" />
          <label className="step-value" onClick={openPicker}>
            <span className="caption" id="wake-label">
              기상 시각
            </span>
            <span className="figure">
              <KoreanTime text={formatKoreanTime(wakeTime)} />
            </span>
            <input
              ref={timeInput}
              name="wake_time"
              type="time"
              required
              value={wakeTime}
              aria-labelledby="wake-label"
              onChange={(e) => e.target.value && setWakeTime(e.target.value)}
            />
          </label>
          <StepButton label="15분 늦게" onClick={() => shiftWake(WAKE_STEP)} sign="plus" />
        </div>

        <div className="stepper" role="group" aria-labelledby="sleep-label">
          <StepButton label="30분 줄이기" onClick={() => shiftSleep(-SLEEP_STEP)} sign="minus" disabled={minSleep <= SLEEP_MIN} />
          <div className="step-value">
            <span className="caption" id="sleep-label">
              최소 수면시간
            </span>
            <output className="figure" aria-live="polite">
              <Duration minutes={minSleep} />
            </output>
          </div>
          <StepButton label="30분 늘리기" onClick={() => shiftSleep(SLEEP_STEP)} sign="plus" disabled={minSleep >= SLEEP_MAX} />
        </div>
        <input type="hidden" name="min_sleep_minutes" value={minSleep} />
      </section>

      {/* 답: 이 화면의 주인공 숫자. 카드로 싸지 않는다 */}
      <section className="hero-num rise" aria-live="polite">
        <p className="eyebrow">마지노선</p>
        <p className="display md">
          <KoreanTime text={formatKoreanTime(deadline)} />
        </p>
        <p className="lead">이때 누워야 {formatDuration(minSleep)} 자요.</p>
      </section>

      <div className="dock">
        <SubmitButton pendingText="저장하는 중…">이대로 시작</SubmitButton>
        {state.error && (
          <p className="error" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

function StepButton({ label, onClick, sign, disabled }: { label: string; onClick: () => void; sign: "minus" | "plus"; disabled?: boolean }) {
  return (
    <button type="button" className="step-btn" onClick={onClick} aria-label={label} disabled={disabled}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path d={sign === "plus" ? "M12 5v14M5 12h14" : "M5 12h14"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
