"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Brake, useLanding } from "@/app/brake/Brake";
import { HOME_APPS } from "@/app/landing/homeApps";
import { formatDuration, sleepStatus, type Goal } from "@/lib/sleep";
import { Check } from "@/lib/ui/Check";
import { Dial } from "@/lib/ui/Dial";
import { Clock } from "@/lib/ui/Duration";
import { calm, springEasing, type Flight } from "@/lib/ui/motion";
import { Logo } from "@/lib/ui/Logo";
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
  const [icon, setIcon] = useState<DOMRect | null>(null); // 누른 아이콘 자리. 앱이 열리는 동안만 있다
  const [from, setFrom] = useState<Flight | undefined>(undefined); // 3초 버튼을 누른 자리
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
      {(scene === "home" || icon) && (
        <Home
          leaving={scene !== "home"}
          onOpen={(rect) => {
            setFrom(undefined);
            if (!calm()) setIcon(rect);
            setScene("brake");
          }}
        />
      )}
      {icon && <AppOpening icon={icon} onDone={() => setIcon(null)} />}
      {/* 고른 뒤에도 남겨 둔다: 글자는 물러나고 버튼은 끝 화면으로 옮겨 간다 */}
      {(scene === "brake" || (from && scene !== "home")) && (
        <Brake
          goal={GOAL}
          app="instagram"
          viaShortcut={false}
          preview
          sample={NIGHT}
          onChoose={(choice, at) => {
            setFrom(at);
            setScene(choice === "hold" ? "held" : "opened");
          }}
        />
      )}
      {scene === "held" && <End held title="잘 자요." lead={KEPT} from={from} />}
      {scene === "opened" && (
        <End title="그냥 열어도 돼요." lead="막지 않고, 3초만 멈춰 드려요." from={from} onAgain={() => setScene("home")} />
      )}
    </div>
  );
}

/** 밤의 홈 화면. 누를 수 있는 것은 인스타그램 하나뿐이고, 그것만 민트로 켜 둔다 */
function Home({ onOpen, leaving }: { onOpen: (icon: DOMRect) => void; leaving: boolean }) {
  return (
    <div className={leaving ? "page leaving" : "page"} inert={leaving}>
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
              <button key={name} type="button" className="home-app go" onClick={(e) => onOpen((e.currentTarget.querySelector(".home-icon") ?? e.currentTarget).getBoundingClientRect())}>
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
              <Logo height={17} label={null} />
            </span>
            <span className="home-label">자랏</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** 아이폰에서 앱이 열리는 모습: 누른 아이콘이 그 자리에서 화면 크기로 커지고, 3초 화면이 같이 다가온다 */
function AppOpening({ icon, onDone }: { icon: DOMRect; onDone: () => void }) {
  const plate = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useLayoutEffect(() => {
    const el = plate.current;
    const app = el?.nextElementSibling;
    if (!el || !app) return;
    const easing = springEasing();
    const box = el.getBoundingClientRect();
    const at = app.getBoundingClientRect();
    const css = getComputedStyle(el);
    const inset = `inset(${icon.top - box.top}px ${box.right - icon.right}px ${box.bottom - icon.bottom}px ${icon.left - box.left}px round 17px)`;
    const grow = el.animate(
      [{ clipPath: inset, backgroundColor: css.getPropertyValue("--mint") }, { backgroundColor: css.backgroundColor, offset: 0.4 }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }],
      { duration: 620, easing },
    );
    // 창의 왼쪽 위에 붙어 창 너비만큼 커진다: 글자가 창 밖으로 나오지 않는다
    const k = icon.width / box.width;
    const a = at.left - box.left;
    const b = at.top - box.top;
    const small = `translate(${icon.left - box.left + k * a - a}px, ${icon.top - box.top + k * b - b}px) scale(${k})`;
    const come = app.animate(
      [{ transformOrigin: "0 0", transform: small, opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.6 }, { transformOrigin: "0 0", transform: "none" }],
      { duration: 620, easing },
    );
    grow.onfinish = () => done.current();
    return () => {
      grow.cancel();
      come.cancel();
    };
  }, [icon]);

  return <div className="app-opening" ref={plate} aria-hidden="true" />;
}

/** 고른 뒤: 진짜 결과 화면과 같은 모양에, 연습이라서 다음 할 일 하나를 아래에 둔다 */
function End({ held, title, lead, from, onAgain }: { held?: boolean; title: string; lead: string; from?: Flight; onAgain?: () => void }) {
  const dial = useLanding(from);
  return (
    <div className={from ? "result next flown" : "result next"}>
      <span className={held ? "brake-dial lit" : "brake-dial"} ref={dial}>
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
