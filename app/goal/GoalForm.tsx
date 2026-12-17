"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveGoal, type GoalState } from "./actions";
import { deadlineHHMM, formatDuration, formatKoreanTime, toHHMM, toMinutes } from "@/lib/sleep";
import { SubmitButton } from "@/lib/ui/SubmitButton";
import { Duration, KoreanTime } from "@/lib/ui/Duration";

const WAKE_STEP = 15; // 기상 시각은 15분씩
const SLEEP_STEP = 30; // 최소 수면시간은 30분씩, 4~9시간
const SLEEP_MIN = 240;
const SLEEP_MAX = 540;
const DAY = 1440;

/** editing: 이미 정한 목표를 고치는 중 */
export function GoalForm({ initial, editing }: { initial: { wakeTime: string; minSleepMinutes: number }; editing?: boolean }) {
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
          <StepButton label="15분 빠르게" onStep={() => shiftWake(-WAKE_STEP)} sign="minus" />
          <label className="step-value" onClick={openPicker}>
            <span className="caption" id="wake-label">
              기상 시각
              {/* 시각을 누르면 시간 고르기 창이 열린다는 표시 */}
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="figure">
              <Swap value={toMinutes(wakeTime)} wrap={DAY}>
                <KoreanTime text={formatKoreanTime(wakeTime)} />
              </Swap>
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
          <StepButton label="15분 늦게" onStep={() => shiftWake(WAKE_STEP)} sign="plus" />
        </div>

        <div className="stepper" role="group" aria-labelledby="sleep-label">
          <StepButton label="30분 줄이기" onStep={() => shiftSleep(-SLEEP_STEP)} sign="minus" disabled={minSleep <= SLEEP_MIN} />
          <div className="step-value">
            <span className="caption" id="sleep-label">
              최소 수면시간
            </span>
            <output className="figure" aria-live="polite">
              <Swap value={minSleep}>
                <Duration minutes={minSleep} />
              </Swap>
            </output>
          </div>
          <StepButton label="30분 늘리기" onStep={() => shiftSleep(SLEEP_STEP)} sign="plus" disabled={minSleep >= SLEEP_MAX} />
        </div>
        <input type="hidden" name="min_sleep_minutes" value={minSleep} />
      </section>

      {/* 답: 이 화면의 주인공 숫자. 카드로 싸지 않고, 남는 자리의 가운데에 둔다 */}
      <section className="hero-num rise" aria-live="polite">
        <p className="eyebrow">마지노선</p>
        <p className="display md">
          <Swap value={toMinutes(deadline)} wrap={DAY}>
            <KoreanTime text={formatKoreanTime(deadline)} />
          </Swap>
        </p>
        <p className="lead">이때 누워야 {formatDuration(minSleep)} 자요.</p>
      </section>

      <div className="dock">
        <SubmitButton pendingText="저장하는 중…">{editing ? "이대로 바꾸기" : "이대로 시작"}</SubmitButton>
        {state.error && (
          <p className="error" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

/**
 * 바뀐 숫자는 바뀐 방향으로 살짝 밀려 들어온다: 늘면 아래에서, 줄면 위에서 (globals.css .swap).
 * wrap: 시각처럼 한 바퀴 도는 값의 둘레(분). 자정을 넘어도 방향이 뒤집히지 않는다 (밤 11:45 → 밤 12:00 은 '늘었다')
 */
function Swap({ value, wrap, children }: { value: number; wrap?: number; children: React.ReactNode }) {
  const [prev, setPrev] = useState(value);
  const [dir, setDir] = useState<"up" | "down" | null>(null);
  if (prev !== value) {
    let d = value - prev;
    if (wrap) d = (((d % wrap) + wrap * 1.5) % wrap) - wrap / 2;
    setPrev(value);
    setDir(d > 0 ? "up" : "down");
  }
  return (
    <span key={value} className={dir ? `swap ${dir}` : "swap"}>
      {children}
    </span>
  );
}

const HOLD_DELAY = 420; // 이만큼 누르고 있으면
const HOLD_EVERY = 110; // 이 간격으로 계속 바뀐다

/** +/- 버튼. 한 번 누르면 한 칸, 길게 누르고 있으면 계속 바뀐다 */
function StepButton({ label, onStep, sign, disabled }: { label: string; onStep: () => void; sign: "minus" | "plus"; disabled?: boolean }) {
  const hold = useRef<{ delay?: number; every?: number; repeated: boolean }>({ repeated: false });

  function stop() {
    window.clearTimeout(hold.current.delay);
    window.clearInterval(hold.current.every);
  }

  // 화면을 떠나거나, 끝(4시간·9시간)에 닿아 버튼이 꺼지면 멈춘다. 꺼진 버튼은 손을 뗐다는 신호를 못 받는다
  useEffect(() => {
    // 끝(4시간·9시간)에 닿아 꺼지면 멈추고, 길게 누른 표시도 지운다 (꺼진 버튼은 손을 뗀 것을 듣지 못한다)
    if (disabled) {
      stop();
      hold.current.repeated = false;
    }
    return stop;
  }, [disabled]);

  return (
    <button
      type="button"
      className="step-btn"
      aria-label={label}
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        stop();
        hold.current.repeated = false;
        hold.current.delay = window.setTimeout(() => {
          hold.current.repeated = true;
          onStep();
          hold.current.every = window.setInterval(onStep, HOLD_EVERY);
        }, HOLD_DELAY);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onClick={() => {
        // 길게 눌러 이미 바뀐 뒤에 오는 클릭은 세지 않는다
        if (hold.current.repeated) hold.current.repeated = false;
        else onStep();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path d={sign === "plus" ? "M12 5v14M5 12h14" : "M5 12h14"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
