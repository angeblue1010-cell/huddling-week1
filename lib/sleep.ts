/**
 * 새벽 제동의 수면시간 계산. 여러 슬라이스(S1 목표, S2 카운트다운, S3 브레이크)가 같이 쓴다.
 * 시각은 모두 기기의 현지 시간 기준이다.
 */

export type Goal = { wakeTime: string; minSleepMinutes: number }; // wakeTime: "07:00"

const MIN = 60 * 1000;

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
}

export function toHHMM(totalMinutes: number): string {
  const t = ((totalMinutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** 마지노선: 늦어도 이때는 자야 최소 수면시간을 지킨다. = 기상 시각 − 최소 수면시간 */
export function deadlineHHMM(goal: Goal): string {
  return toHHMM(toMinutes(goal.wakeTime) - goal.minSleepMinutes);
}

/** 낮에 자는 사람은 마지노선이 아침·낮이라 '오늘 밤'이라고 하지 않는다 */
function sleepsAtNight(goal: Goal): boolean {
  const h = Math.floor(toMinutes(deadlineHHMM(goal)) / 60);
  return h < 6 || h >= 18;
}

/** "오늘 밤 마지노선" */
export function deadlineName(goal: Goal): string {
  return sleepsAtNight(goal) ? "오늘 밤 마지노선" : "다음 마지노선";
}

/** "오늘 밤엔 새벽 1:00 전에 누워요." */
export function deadlineReminder(goal: Goal): string {
  return `${sleepsAtNight(goal) ? "오늘 밤엔 " : ""}${formatKoreanTime(deadlineHHMM(goal))} 전에 누워요.`;
}

/** now 이후 처음 오는 기상 시각 */
export function nextWake(goal: Goal, now: Date): Date {
  const wake = new Date(now);
  const m = toMinutes(goal.wakeTime);
  wake.setHours(Math.floor(m / 60), m % 60, 0, 0);
  if (wake.getTime() <= now.getTime()) wake.setDate(wake.getDate() + 1);
  return wake;
}

export type SleepStatus = {
  /** 지금 바로 자면 잘 수 있는 시간(분) */
  sleepLeftMinutes: number;
  /** 마지노선까지 남은 시간(밀리초). 음수면 마지노선을 넘었다 */
  msToDeadline: number;
  /** 아직 밤이 아니다. 낮에 "지금 자면 16시간"은 말이 안 되니, 화면은 큰 숫자를 오늘 밤 마지노선으로 바꾼다 */
  day: boolean;
  deadline: Date;
  wake: Date;
};

const NIGHT_MINUTES = 600; // 기상까지 10시간 안쪽이면 밤으로 본다 (7시 기상이면 밤 9시부터)
const NIGHT_MARGIN = 120; // 최소 수면시간이 길면 마지노선 2시간 전부터
/** 이보다 많이 남았을 때 내려놓은 것은 낮에 누른 것이라 '지킨 잠'으로 세지 않는다 */
export const KEPT_MAX_MINUTES = 660;

function isDay(goal: Goal, now: Date, sleepLeftMinutes: number): boolean {
  // 자정부터 새벽 6시까지는 늦게 일어나는 사람에게도 밤이다
  return now.getHours() >= 6 && sleepLeftMinutes > Math.max(NIGHT_MINUTES, goal.minSleepMinutes + NIGHT_MARGIN);
}

export function sleepStatus(goal: Goal, now: Date = new Date()): SleepStatus {
  const wake = nextWake(goal, now);
  const deadline = new Date(wake.getTime() - goal.minSleepMinutes * MIN);
  const sleepLeftMinutes = Math.floor((wake.getTime() - now.getTime()) / MIN);
  return {
    sleepLeftMinutes,
    msToDeadline: deadline.getTime() - now.getTime(),
    day: isDay(goal, now, sleepLeftMinutes),
    deadline,
    wake,
  };
}

/** 372 → "6시간 12분" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}

/** 밀리초 → "1:05:09" */
export function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${h}:${mm}:${ss}`;
}

/** "01:00" → "새벽 1:00", "00:00" → "밤 12:00", "23:30" → "밤 11:30" */
export function formatKoreanTime(hhmm: string): string {
  const total = toMinutes(hhmm);
  const h = Math.floor(total / 60);
  const m = String(total % 60).padStart(2, "0");
  const label = h === 0 ? "밤" : h < 6 ? "새벽" : h < 12 ? "오전" : h < 18 ? "오후" : "밤"; // 00:xx 는 "밤 12:xx"
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${label} ${h12}:${m}`;
}
