import type { Metadata } from "next";
import { WeekView, type WeekNight } from "@/app/week/WeekView";
import { Duration } from "@/lib/ui/Duration";
import { Mark } from "@/lib/ui/Mark";
import { Countdown } from "@/app/countdown/Countdown";
import { CountdownNav } from "@/app/countdown/CountdownNav";
import { Brake, BrakeResult } from "@/app/brake/Brake";
import { Landing } from "@/app/Landing";
import { ErrorPreview } from "./ErrorPreview";
import { CountdownOverPreview } from "./CountdownOverPreview";
import WeekLoading from "@/app/week/loading";
import NotFound from "@/app/not-found";

const SAMPLE_GOAL = { wakeTime: "07:00", minSleepMinutes: 360 };

export const metadata: Metadata = { title: "디자인 실험실" };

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

/**
 * 디자인 실험실: 위는 실제 주간 기록 화면(WeekView)을 예시 데이터로, 아래는 globals.css 부품.
 * 새 값은 여기서 먼저 써 보고 docs/design.md에 옮긴다.
 */
export default async function LabPage({ searchParams }: PageProps<"/drafts/lab">) {
  // 로그인 없이 화면을 보려고: ?screen=landing · countdown · countdown-over · brake · result · week · week-loading · week-empty · week-error · error · not-found
  // 예시 데이터로 그 화면만 그린다. 버튼을 눌러도 기록은 저장되지 않는다. 목표 설정은 /goal 이 로그인 없이 열린다
  const { screen } = await searchParams;
  if (screen === "countdown") {
    return (
      <div className="page center">
        <Countdown goal={SAMPLE_GOAL} />
        <CountdownNav />
      </div>
    );
  }
  if (screen === "landing") return <Landing />;
  if (screen === "countdown-over") {
    return (
      <div className="page center">
        <CountdownOverPreview />
        <CountdownNav />
      </div>
    );
  }
  if (screen === "result") return <BrakeResult minutes={405} />;
  if (screen === "week-loading") return <WeekLoading />;
  if (screen === "week") return <WeekView nights={NIGHTS} />;
  if (screen === "week-empty") return <WeekView nights={NIGHTS.map((n) => ({ ...n, holds: 0, opens: 0, keptMinutes: null }))} />;
  if (screen === "week-error") return <WeekView nights={NIGHTS} error />;
  if (screen === "error") return <ErrorPreview />;
  if (screen === "not-found") return <NotFound />;
  if (screen === "brake") {
    return (
      <div className="page center">
        <Brake goal={SAMPLE_GOAL} app="instagram" viaShortcut={false} preview />
      </div>
    );
  }

  return (
    <div className="page" style={{ gap: "var(--s7)" }}>
      <WeekView nights={NIGHTS} />

      <hr style={{ border: "none", borderTop: "1px solid var(--hairline)" }} />

      <section className="stack">
        <h2 className="heading">부품</h2>
        <p className="caption">globals.css · docs/design.md 기준</p>
      </section>

      <section className="stack">
        <p className="caption">글자 단계</p>
        <p className="display">
          <Duration minutes={406} />
        </p>
        <p className="figure">1:24:09</p>
        <p className="title">제목 28</p>
        <p className="heading">소제목 17</p>
        <p className="body">본문 15</p>
        <p className="caption">캡션 13</p>
      </section>

      <section className="stack">
        <p className="caption">버튼 · 3초 동안 / 누를 수 있을 때</p>
        <div className="actions">
          <button type="button" className="primary" disabled>
            2초만
          </button>
          <button type="button" className="primary">
            폰 내려놓기
          </button>
          <button type="button" className="text-button">
            그래도 열기
          </button>
        </div>
      </section>

      <section className="stack">
        <p className="caption">입력</p>
        <input type="time" defaultValue="07:00" aria-label="예시 입력" />
      </section>

      <section className="stack">
        <p className="caption">있음·없음 표시 · 배지</p>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--s4)" }}>
          <Mark state="held" />
          <Mark state="opened" />
          <Mark state="none" />
          <span className="badge">7일 중 5일</span>
        </div>
      </section>

      <section className="stack">
        <p className="caption">결과 알림 · 실제로는 전체 화면</p>
        <div className="card" style={{ height: 220, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <p className="title">잘 자.</p>
          <p className="caption">6시간 45분 지켰다</p>
        </div>
      </section>
    </div>
  );
}

