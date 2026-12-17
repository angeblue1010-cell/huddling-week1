"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Brake } from "@/app/brake/Brake";
import { HOME_APPS } from "@/app/landing/homeApps";
import { formatDuration, sleepStatus, type Goal } from "@/lib/sleep";
import { Check } from "@/lib/ui/Check";
import { Dial } from "@/lib/ui/Dial";
import { Clock } from "@/lib/ui/Duration";
import { Symbol } from "@/lib/ui/Symbol";
import { NavLink, TopBar } from "@/lib/ui/TopBar";

/** home: 인스타 누르기 → brake: 진짜 3초 화면 → held(폰 내려놓기) · opened(그래도 열기) */
type Scene = "home" | "brake" | "held" | "opened";

// 예시 밤. 랜딩 목업과 같은 밤 12:14, 7시 기상이라 낮에 해 봐도 "지금 자면 6시간 46분"이 나온다
const GOAL: Goal = { wakeTime: "07:00", minSleepMinutes: 360 };
const NIGHT = new Date(2026, 0, 15, 0, 14);
const KEPT = `${formatDuration(sleepStatus(GOAL, NIGHT).sleepLeftMinutes)} 지켰어요.`;

const LABEL: Record<Scene, string> = {
  home: "연습용 홈 화면",
  brake: "연습용 3초 화면",
  held: `잘 자요. ${KEPT}`,
  opened: "그냥 열어도 돼요.",
};

/** 튜토리얼 화면 전체. start: 실험실에서 장면 하나만 볼 때 */
export function TryScreen({ start = "home" }: { start?: Scene }) {
  const [scene, setScene] = useState<Scene>(start);
  const stage = useRef<HTMLDivElement>(null);
  const shown = useRef<Scene>(start);

  // 장면이 바뀌면 누른 버튼이 사라진다: 초점을 새 장면으로 옮겨, 화면 읽기 프로그램과 키보드가 길을 잃지 않게 한다
  useEffect(() => {
    if (shown.current === scene) return;
    shown.current = scene;
    window.scrollTo(0, 0);
    stage.current?.focus({ preventScroll: true });
  }, [scene]);

  return (
    <div className="try" ref={stage} tabIndex={-1} role="group" aria-label={LABEL[scene]}>
      {scene === "home" && <Home onOpen={() => setScene("brake")} />}
      {scene === "brake" && (
        <Brake
          goal={GOAL}
          app="instagram"
          viaShortcut={false}
          preview
          sample={NIGHT}
          onChoose={(choice) => setScene(choice === "hold" ? "held" : "opened")}
        />
      )}
      {scene === "held" && <End held title="잘 자요." lead={KEPT} />}
      {scene === "opened" && (
        <End title="그냥 열어도 돼요." lead="막지 않고, 3초만 멈춰 드려요." onAgain={() => setScene("home")} />
      )}
    </div>
  );
}

/** 밤의 홈 화면. 누를 수 있는 것은 인스타그램 하나뿐이고, 그것만 민트로 켜 둔다 */
function Home({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="page">
      <TopBar
        right={
          <NavLink href="/goal" icon="none">
            건너뛰기
          </NavLink>
        }
      />
      <header className="intro rise">
        <h1 className="title">인스타를 눌러 보세요.</h1>
        <p className="body">자려고 누웠다고 해 볼게요.</p>
      </header>
      <div className="try-home rise">
        <div className="home-widget">
          <span className="home-date">오늘 밤</span>
          <span className="home-time">
            <Clock text="12:14" />
          </span>
        </div>
        <div className="home-grid">
          {HOME_APPS.map(({ name, icon }) => {
            const inner = (
              <>
                <span className="home-icon">
                  <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
                    {icon}
                  </svg>
                </span>
                <span className="home-label">{name}</span>
              </>
            );
            return name === "인스타그램" ? (
              <button key={name} type="button" className="home-app go" onClick={onOpen}>
                {inner}
              </button>
            ) : (
              <span key={name} className="home-app" aria-hidden="true">
                {inner}
              </span>
            );
          })}
          <span className="home-app" aria-hidden="true">
            <span className="home-icon">
              <Symbol size={30} lit={3} />
            </span>
            <span className="home-label">자랏</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** 고른 뒤: 진짜 결과 화면과 같은 모양에, 연습이라서 다음 할 일 하나를 아래에 둔다 */
function End({ held, title, lead, onAgain }: { held?: boolean; title: string; lead: string; onAgain?: () => void }) {
  return (
    <div className="result next">
      <span className={held ? "brake-dial lit" : "brake-dial"}>
        <Dial mode="done" />
        <span className="brake-core">
          <Check size={52} weight={2.4} />
        </span>
      </span>
      <h1 className="title">{title}</h1>
      <p className="lead">{lead}</p>
      <div className="result-next">
        <Link href="/goal" className="primary">
          내 시간으로 맞추기
        </Link>
        {onAgain && (
          <button type="button" className="text-button" onClick={onAgain}>
            다시 해 보기
          </button>
        )}
      </div>
    </div>
  );
}
