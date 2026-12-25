import type { Metadata } from "next";
import { WeekView, type WeekNight } from "@/app/week/WeekView";
import { Duration } from "@/lib/ui/Duration";
import { Mark } from "@/lib/ui/Mark";
import Link from "next/link";
import { GoalScreen } from "@/app/goal/GoalScreen";
import { deadlineReminder } from "@/lib/sleep";
import { CountdownScreen } from "@/app/countdown/CountdownScreen";
import { Dial } from "@/lib/ui/Dial";
import { Check } from "@/lib/ui/Check";
import { NightBar } from "@/lib/ui/NightBar";
import { TopBar } from "@/lib/ui/TopBar";
import { Brake, BrakeResult } from "@/app/brake/Brake";
import { SetupScreen } from "@/app/setup/SetupScreen";
import { HomeIconScreen } from "@/app/home/[app]/HomeIconScreen";
import { TryScreen } from "@/app/try/TryScreen";
import { Landing } from "@/app/Landing";
import { ErrorPreview } from "./ErrorPreview";
import { CountdownOverPreview } from "./CountdownOverPreview";
import { OgCard } from "./OgCard";
import WeekLoading from "@/app/week/loading";
import GoalLoading from "@/app/goal/loading";
import CountdownLoading from "@/app/countdown/loading";
import BrakeLoading from "@/app/brake/loading";
import { BrakeLoadError, BrakeNoGoal } from "@/app/brake/BrakeStates";
import { WeekNoSession } from "@/app/week/WeekView";
import NotFound from "@/app/not-found";
import { AdminError, AdminView } from "@/app/admin/AdminView";
import { Gate } from "@/app/admin/Gate";
import { readRange, type Stats } from "@/app/admin/stats";

const SAMPLE_GOAL = { wakeTime: "07:00", minSleepMinutes: 360 };
// 실험실에서 '그래도 열기'는 아무 데도 가지 않게
const LAB_OPEN = { href: "#", label: "그래도 열기" };

export const metadata: Metadata = { title: "디자인 실험실", robots: { index: false } };

/** 예시 데이터: 실제 화면은 weekly_nights 뷰에서 읽는다 (slices.md S4) */
const NIGHTS: WeekNight[] = [
  { date: "2026-12-10", holds: 2, opens: 0, keptMinutes: 315 },
  { date: "2026-12-11", holds: 4, opens: 0, keptMinutes: 380 },
  { date: "2026-12-12", holds: 0, opens: 0, keptMinutes: null },
  { date: "2026-12-13", holds: 1, opens: 0, keptMinutes: 350 },
  { date: "2026-12-14", holds: 0, opens: 2, keptMinutes: null },
  { date: "2026-12-15", holds: 3, opens: 0, keptMinutes: 370 },
  { date: "2026-12-16", holds: 2, opens: 0, keptMinutes: 406 },
];

/** 관리자 화면의 예시 숫자. 실제로는 admin_stats 함수가 준다 */
const STATS: Stats = {
  today: "2026-12-25",
  visits: 128,
  sources: [
    { source: "instagram", visits: 74 },
    { source: "threads", visits: 41 },
    { source: "direct", visits: 9 },
    { source: "naver-blog-review", visits: 4 },
  ],
  goals: 17,
  people: 12,
  holds: 23,
  opens: 9,
  daily: [0, 0, 1, 0, 3, 2, 0, 5, 9, 14, 8, 21, 37, 28].map((visits, i) => ({ day: `2026-12-${12 + i}`, visits, holds: Math.round(visits / 6), opens: Math.round(visits / 11) })),
};
const NO_STATS: Stats = { ...STATS, visits: 0, sources: [], goals: 0, people: 0, holds: 0, opens: 0, daily: STATS.daily.map((d) => ({ ...d, visits: 0, holds: 0, opens: 0 })) };

/**
 * 디자인 실험실: 위는 실제 주간 기록 화면(WeekView)을 예시 데이터로, 아래는 globals.css 부품.
 * 새 값은 여기서 먼저 써 보고 docs/design.md에 옮긴다.
 */
export default async function LabPage({ searchParams }: PageProps<"/drafts/lab">) {
  // 로그인 없이 화면을 보려고: ?screen= 뒤에 아래 SCREENS 중 하나. 예시 데이터로 그 화면만 그린다.
  // 버튼을 눌러도 기록은 저장되지 않는다. 목표 설정은 /goal 이 로그인 없이 열린다
  const { screen, wake, sleep, range } = await searchParams;
  // ?wake=14:45&sleep=540 으로 다른 목표를 넣어 볼 수 있다 (카운트다운·3초 멈춤·목표 고치기)
  const goal = { wakeTime: typeof wake === "string" ? wake : SAMPLE_GOAL.wakeTime, minSleepMinutes: Number(sleep) || SAMPLE_GOAL.minSleepMinutes };
  if (screen === "landing") return <Landing />;
  if (screen === "landing-android") return <Landing android />;
  if (screen === "try") return <TryScreen />;
  if (screen === "try-brake") return <TryScreen start="brake" />;
  if (screen === "try-held") return <TryScreen start="held" />;
  if (screen === "try-opened") return <TryScreen start="opened" />;
  if (screen === "goal-edit") return <GoalScreen goal={goal} />;
  if (screen === "countdown") return <CountdownScreen goal={goal} used />;
  if (screen === "countdown-new") return <CountdownScreen goal={goal} />;
  if (screen === "countdown-android") return <CountdownScreen goal={goal} android />;
  if (screen === "countdown-auto") return <CountdownScreen goal={goal} auto />;
  if (screen === "home-icon") return <HomeIconScreen app="instagram" goal={goal} place="iphone" />;
  if (screen === "home-icon-in-app") return <HomeIconScreen app="youtube" goal={goal} place="in-app" />;
  if (screen === "home-icon-android") return <HomeIconScreen app="instagram" goal={goal} place="android" />;
  if (screen === "setup-android") return <SetupScreen place="android" />;
  if (screen === "setup") return <SetupScreen place="iphone" />;
  if (screen === "setup-in-app") return <SetupScreen place="in-app" />;
  if (screen === "setup-other") return <SetupScreen place="other" />;
  if (screen === "result-try") return <BrakeResult minutes={405} exit="/drafts/lab?screen=setup" />;
  if (screen === "countdown-over") return <CountdownOverPreview />;
  if (screen === "brake") return <Brake goal={goal} app="instagram" via={null} preview />;
  if (screen === "result") return <BrakeResult minutes={405} />;
  if (screen === "week") return <WeekView nights={NIGHTS} />;
  if (screen === "week-loading") return <WeekLoading />;
  if (screen === "week-empty") return <WeekView nights={NIGHTS.map((n) => ({ ...n, holds: 0, opens: 0, keptMinutes: null }))} />;
  if (screen === "week-no-hold") return <WeekView nights={NIGHTS.map((n, i) => ({ ...n, holds: 0, opens: i % 3 === 0 ? 1 : 0, keptMinutes: null }))} />;
  if (screen === "week-day-only") return <WeekView nights={NIGHTS.map((n) => ({ ...n, keptMinutes: null }))} />;
  if (screen === "result-day") return <BrakeResult reminder={deadlineReminder(goal)} />;
  if (screen === "week-error") return <WeekView nights={NIGHTS} error />;
  if (screen === "error") return <ErrorPreview />;
  if (screen === "not-found") return <NotFound />;
  if (screen === "og") return <OgCard />;
  if (screen === "goal-loading") return <GoalLoading />;
  if (screen === "countdown-loading") return <CountdownLoading />;
  if (screen === "brake-loading") return <BrakeLoading />;
  if (screen === "brake-no-goal") return <BrakeNoGoal open={LAB_OPEN} />;
  if (screen === "brake-error") return <BrakeLoadError retryHref="/drafts/lab?screen=brake-error" open={LAB_OPEN} />;
  if (screen === "result-unsaved") return <BrakeResult minutes={405} note="이번 밤은 기록에 못 남겼어요." />;
  if (screen === "week-no-session") return <WeekNoSession />;
  if (screen === "admin") return <AdminView stats={STATS} range={readRange(range)} />;
  if (screen === "admin-empty") return <AdminView stats={NO_STATS} range="today" mine />;
  if (screen === "admin-login") return <Gate />;
  if (screen === "admin-setup") return <Gate code="lab" />;
  if (screen === "admin-error") return <AdminError />;

  // 서버 시각과 상관없이 같은 그림이 나오게 고정한 예시 밤 (22:14 지금, 01:00 마지노선, 07:00 기상)
  const at = (d: number, h: number, m: number) => new Date(2026, 11, d, h, m);

  return (
    <div className="page lab">
      <TopBar right={<span className="caption">디자인 실험실</span>} />
      <header className="intro">
        <h1 className="title">부품</h1>
        <p className="body">globals.css · docs/design.md 기준. 화면은 ?screen= 으로 연다.</p>
        <nav className="lab-links">
          {SCREENS.map((s) => (
            <Link key={s} href={`/drafts/lab?screen=${s}`} className="badge">
              {s}
            </Link>
          ))}
        </nav>
      </header>

      <section className="stack">
        <h2 className="eyebrow">글자</h2>
        <p className="display">
          <Duration minutes={406} />
        </p>
        <p className="figure">2:46:44</p>
        <p className="title">이번 주 12번 멈췄네요.</p>
        <p className="heading">첫 밤을 기다리는 중</p>
        <p className="body">인스타·유튜브 열기 전, 딱 3초 멈춰 세워요.</p>
        <p className="caption">마지노선 새벽 1:00</p>
      </section>

      <section className="stack">
        <h2 className="eyebrow">3초 고리 · 1초 → 2초 → 3초(켜짐)</h2>
        <div className="lab-row">
          {[1, 2].map((n) => (
            <span key={n} className="brake-dial xs">
              <Dial mode="done" started={n} />
              <span className="brake-core">
                <Check size={22} weight={2.6} />
              </span>
            </span>
          ))}
          <span className="brake-dial xs lit">
            <Dial mode="done" />
            <span className="brake-core">
              <Check size={22} weight={2.6} />
            </span>
          </span>
        </div>
      </section>

      <section className="stack">
        <h2 className="eyebrow">밤 타임라인</h2>
        <div className="card">
          <NightBar mode="live" now={at(16, 22, 14)} deadline={at(17, 1, 0)} wake={at(17, 7, 0)} />
        </div>
        <div className="card">
          <NightBar mode="live" now={at(17, 2, 10)} deadline={at(17, 1, 0)} wake={at(17, 7, 0)} />
        </div>
      </section>

      <section className="stack">
        <h2 className="eyebrow">버튼</h2>
        <button type="button" className="primary">
          이대로 시작
        </button>
        <button type="button" className="primary" disabled>
          저장하는 중…
        </button>
        <button type="button" className="text-button">
          그래도 열기
        </button>
      </section>

      <section className="stack">
        <h2 className="eyebrow">표시</h2>
        <div className="lab-row">
          <Mark state="held" />
          <Mark state="opened" />
          <Mark state="none" />
          <span className="badge">7일 중 5일</span>
          <span className="pill">인스타그램 열기 전에</span>
        </div>
      </section>
    </div>
  );
}

const SCREENS = [
  "landing",
  "try",
  "try-brake",
  "try-held",
  "try-opened",
  "goal-edit",
  "countdown",
  "countdown-new",
  "countdown-auto",
  "home-icon",
  "home-icon-in-app",
  "setup",
  "setup-in-app",
  "setup-other",
  "countdown-over",
  "brake",
  "result",
  "result-day",
  "result-try",
  "week",
  "week-loading",
  "week-empty",
  "week-no-hold",
  "week-day-only",
  "week-error",
  "error",
  "not-found",
  "og",
  "goal-loading",
  "countdown-loading",
  "brake-loading",
  "brake-no-goal",
  "brake-error",
  "result-unsaved",
  "week-no-session",
  "admin",
  "admin-empty",
  "admin-login",
  "admin-setup",
  "admin-error",
];
