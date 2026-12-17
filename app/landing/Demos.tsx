"use client";

import { Check } from "@/lib/ui/Check";
import { Clock, Duration, KoreanTime } from "@/lib/ui/Duration";
import { Mark, type NightState } from "@/lib/ui/Mark";
import { NightBar } from "@/lib/ui/NightBar";
import { Symbol } from "@/lib/ui/Symbol";
import { ringSegments } from "@/lib/ui/ring";
import { formatKoreanTime, toHHMM } from "@/lib/sleep";
import { useDemoLoop } from "./useDemoLoop";

/*
 * 랜딩의 아이폰 목업 3개. 안의 화면은 실제 화면과 같은 클래스(globals.css)로 그린 그림이다.
 * 누를 수 있는 것은 하나도 없고(전부 span), 화면 읽기 프로그램도 읽지 않는다 (aria-hidden + inert).
 * 한 바퀴: 누르기(0.35초) → 화면 바뀜(0.3초) → 결과, 4~6초. 움직임 줄이기 설정이면 결과 한 장.
 */

const RING = ringSegments(100, 100, 92, 14);

/** big: 첫 화면에서 조금 더 크게 */
function Phone({
  stageRef,
  time,
  big,
  children,
}: {
  stageRef: React.Ref<HTMLDivElement>;
  time: string;
  big?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={big ? "phone-stage big" : "phone-stage"} ref={stageRef} aria-hidden="true" inert>
      <div className="phone">
        <div className="phone-screen">
          <div className="phone-canvas">
            {children}
            <div className="phone-status">
              <span>
                <Clock text={time} />
              </span>
              <span className="phone-battery" />
            </div>
          </div>
        </div>
        <span className="phone-island" />
      </div>
    </div>
  );
}

function MockWordmark() {
  return (
    <span className="wordmark">
      <Symbol size={20} lit={3} />
      <span>자랏</span>
    </span>
  );
}

function Chevron({ back }: { back?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Sign({ plus }: { plus?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path
        d={plus ? "M12 5v14M5 12h14" : "M5 12h14"}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Fills({ filled, instant }: { filled: number; instant?: boolean }) {
  return (
    <svg className="dial" viewBox="0 0 200 200">
      {RING.map((d) => (
        <path key={`t${d}`} d={d} className="dial-track" />
      ))}
      {RING.map((d, i) => (
        <path
          key={`f${d}`}
          d={d}
          pathLength={1}
          className={`mock-fill${i < filled ? " on" : ""}${instant ? " instant" : ""}`}
        />
      ))}
    </svg>
  );
}

/* ── 1. 목표 정하기 (S1): + 를 두 번 누르면 기상 시각과 마지노선이 15분씩 늦춰진다 ── */
const GOAL_STEPS = [700, 350, 1250, 350, 1650] as const;

export function GoalDemo() {
  const { ref, step } = useDemoLoop(GOAL_STEPS, 4);
  const taps = step < 2 ? 0 : step < 4 ? 1 : 2;
  const wake = 7 * 60 + taps * 15;
  const deadline = wake - 6 * 60;

  return (
    <Phone stageRef={ref} time="11:42">
      {/* 2/3만 보이므로 위 줄(로고)과 아래 버튼은 빼고, 답인 마지노선까지 보이게 붙인다 */}
      <div className="mock-screen mock-goal">
        <div className="intro">
          <p className="title">몇 시에 일어나세요?</p>
          <p className="body">가입 없이, 나만 볼 수 있어요.</p>
        </div>
        <div className="mock-form">
          <section className="card inputs">
            <div className="stepper">
              <span className="step-btn">
                <Sign />
              </span>
              <span className="step-value">
                <span className="caption">기상 시각</span>
                <span className="figure mock-swap" key={wake}>
                  <KoreanTime text={formatKoreanTime(toHHMM(wake))} />
                </span>
              </span>
              <span
                className={
                  step === 1 || step === 3 ? "step-btn tapping" : "step-btn"
                }
              >
                <Sign plus />
              </span>
            </div>
            <div className="stepper">
              <span className="step-btn">
                <Sign />
              </span>
              <span className="step-value">
                <span className="caption">최소 수면시간</span>
                <span className="figure">
                  <Duration minutes={360} />
                </span>
              </span>
              <span className="step-btn">
                <Sign plus />
              </span>
            </div>
          </section>
          <section className="hero-num">
            <p className="eyebrow">마지노선</p>
            <p className="display md">
              <span className="mock-swap" key={deadline}>
                <KoreanTime text={formatKoreanTime(toHHMM(deadline))} />
              </span>
            </p>
            <p className="lead">이때 누워야 6시간 자요.</p>
          </section>
        </div>
      </div>
    </Phone>
  );
}

/* ── 3초 멈춤 화면 한 장: 첫 화면 목업과 둘째 기능 목업이 같이 쓴다 ── */
/** simple: 첫 화면용. 위 배지와 아래 링크를 빼고 숫자와 고리만 */
function BrakeScene({
  filled,
  instant,
  ready,
  label,
  tapping,
  simple,
}: {
  filled: number;
  instant?: boolean;
  ready: boolean;
  label: string;
  tapping?: boolean;
  simple?: boolean;
}) {
  return (
    <div className={simple ? "brake simple" : "brake"}>
      <div className="brake-top">
        {!simple && <p className="pill">인스타그램 열기 전에</p>}
        <div className="hero-num center">
          <p className="eyebrow">지금 자면</p>
          <p className="display">
            <Duration minutes={406} />
          </p>
          <p className="lead">잘 수 있어요.</p>
        </div>
      </div>
      <span className={ready ? "brake-button ready" : "brake-button"}>
        <span className={tapping ? "brake-dial tapping" : "brake-dial"}>
          <Fills filled={filled} instant={instant} />
          <span className="brake-core">
            <Check size={52} weight={2.4} />
          </span>
        </span>
        <span className="brake-label">{label}</span>
      </span>
      {!simple && <span className="text-button">그래도 열기</span>}
    </div>
  );
}

const waitLabel = (secondsLeft: number) => `${secondsLeft}초만 기다려요`;

/* ── 첫 화면: 3초 멈춤 (S3). 세 칸이 1초씩 차면 버튼이 켜지고, 누르면 '잘 자요.' ── */
const BRAKE_STEPS = [300, 1000, 1000, 1000, 800, 350, 1550] as const;

export function BrakeDemo() {
  const { ref, step } = useDemoLoop(BRAKE_STEPS, 4);
  const ready = step >= 4;
  const label = ready
    ? "폰 내려놓기"
    : waitLabel(step <= 1 ? 3 : step === 2 ? 2 : 1);

  return (
    <Phone stageRef={ref} time="12:14" big>
      <div className="mock-screen">
        <BrakeScene
          filled={Math.min(step, 3)}
          instant={step === 0}
          ready={ready}
          label={label}
          tapping={step === 5}
          simple
        />
      </div>
      <div
        className={
          step === 6
            ? "mock-screen mock-result show"
            : "mock-screen mock-result"
        }
      >
        <span className="brake-dial lit">
          <Fills filled={3} instant />
          <span className="brake-core">
            <Check size={52} weight={2.4} />
          </span>
        </span>
        <p className="title">잘 자요.</p>
        <p className="lead">6시간 46분 지켰어요.</p>
      </div>
    </Phone>
  );
}

/* ── 2. 인스타·유튜브를 열 때 (S3): 홈 화면에서 인스타그램을 누르면 3초 화면이 먼저 올라온다 ── */
const HOME_STEPS = [700, 350, 300, 1000, 1000, 1000, 1300] as const;

// 다른 앱은 로고 대신 뜻만 그린 아이콘
const HOME_APPS: { name: string; icon: React.ReactNode }[] = [
  { name: "메시지", icon: <path d="M5 6.5h14v9h-8l-4 3.2v-3.2H5z" /> },
  { name: "사진", icon: <path d="M4.5 17.5l5-6.2 3.6 4 2.4-2.6 4 4.8zM15.8 6.8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" /> },
  { name: "카메라", icon: <path d="M4.5 8.5h3.6l1.4-2.2h5l1.4 2.2h3.6v9.2h-15zM12 10.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z" /> },
  { name: "시계", icon: <path d="M12 4.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15zM12 8v4l2.8 1.8" /> },
  { name: "인스타그램", icon: <path d="M12 18.6s-7.2-4.3-7.2-9.1A3.8 3.8 0 0 1 12 7.7a3.8 3.8 0 0 1 7.2 1.8c0 4.8-7.2 9.1-7.2 9.1z" /> },
  { name: "유튜브", icon: <path d="M8.5 6.2l9.5 5.8-9.5 5.8z" /> },
  { name: "음악", icon: <path d="M9.6 16.8V6.6l8-1.6v10.2M7.6 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM15.6 13.2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" /> },
];

export function HomeDemo() {
  const { ref, step } = useDemoLoop(HOME_STEPS, 4);
  // 0: 3초 화면이 내려가고 홈 화면 → 1: 인스타그램 누르기 → 2: 3초 화면이 올라옴 → 3~5: 한 칸씩 1초 → 6: 버튼 켜짐
  const filled = step === 0 || step >= 5 ? 3 : step >= 3 ? step - 2 : 0;
  const ready = step === 0 || step === 6;
  const label = ready ? "폰 내려놓기" : waitLabel(step === 4 ? 2 : step === 5 ? 1 : 3);

  return (
    <Phone stageRef={ref} time="12:14">
      <div className="mock-screen mock-home">
        <div className="home-widget">
          <span className="home-date">12월 17일 목요일</span>
          <span className="home-time">
            <Clock text="12:14" />
          </span>
        </div>
        <div className="home-grid">
          {HOME_APPS.map(({ name, icon }) => (
            <span key={name} className="home-app">
              <span className={name === "인스타그램" && step === 1 ? "home-icon tapping" : "home-icon"}>
                <svg width="30" height="30" viewBox="0 0 24 24">
                  {icon}
                </svg>
              </span>
              <span className="home-label">{name}</span>
            </span>
          ))}
          <span className="home-app">
            <span className="home-icon">
              <Symbol size={30} lit={3} />
            </span>
            <span className="home-label">자랏</span>
          </span>
        </div>
      </div>
      <div className={step >= 2 ? "mock-screen" : "mock-screen off-down"}>
        <BrakeScene filled={filled} instant={step < 3} ready={ready} label={label} />
      </div>
    </Phone>
  );
}

/* ── 3. 주간 기록 (S2 → S4): 카운트다운에서 '기록'을 누르면 이번 주가 열리고, 오늘 밤이 하나 쌓인다 ── */
const WEEK_STEPS = [800, 350, 350, 650, 2350] as const;

const PAST: { day: string; state: NightState }[] = [
  { day: "목", state: "held" },
  { day: "금", state: "held" },
  { day: "토", state: "none" },
  { day: "일", state: "held" },
  { day: "월", state: "opened" },
  { day: "화", state: "held" },
];

// 카운트다운 장면의 시각: 밤 11:51:11, 기상 7:15, 최소 6시간 → 마지노선 새벽 1:15
const NOW = new Date(2026, 11, 16, 23, 51, 11);
const DEADLINE = new Date(2026, 11, 17, 1, 15);
const WAKE = new Date(2026, 11, 17, 7, 15);

export function WeekDemo() {
  const { ref, step } = useDemoLoop(WEEK_STEPS, 4);
  const onWeek = step >= 2;
  const today = step >= 4;
  const reset = step === 0 ? " instant" : "";

  return (
    <Phone stageRef={ref} time="11:51">
      <div className={onWeek ? "mock-screen off-left" : `mock-screen${reset}`}>
        <div className="topbar">
          <div>
            <MockWordmark />
          </div>
          <div>
            <span
              className={step === 1 ? "nav-link next tapping" : "nav-link next"}
            >
              기록
              <Chevron />
            </span>
          </div>
        </div>
        <div className="countdown">
          <section className="hero-num">
            <p className="eyebrow">지금 자면</p>
            <p className="display">
              <Duration minutes={443} />
            </p>
            <p className="lead">잘 수 있어요.</p>
          </section>
          <section className="card timeline-card">
            <div className="intro">
              <p className="caption">마지노선까지</p>
              <p className="figure">
                <Clock text="1:23:49" />
              </p>
            </div>
            <NightBar mode="live" now={NOW} deadline={DEADLINE} wake={WAKE} />
          </section>
        </div>
      </div>

      <div className={onWeek ? "mock-screen" : `mock-screen off-right${reset}`}>
        <div className="topbar">
          <div>
            <span className="nav-link back">
              <Chevron back />
              지금 자면
            </span>
          </div>
          <div>
            <span className="caption">12월 11일 – 17일</span>
          </div>
        </div>
        <div className="intro">
          <p className="title">
            이번 주
            <br />
            <span className="mock-swap" key={today ? 13 : 12}>
              {today ? 13 : 12}
            </span>
            번 멈췄네요.
          </p>
          <p className="body">그래도 연 건 2번이에요.</p>
        </div>
        <section className="card">
          <div className="card-head">
            <p className="caption">평균 지킨 잠</p>
            <span className="badge">7일 중 {today ? 5 : 4}일</span>
          </div>
          <p className="display sm">
            <Duration minutes={364} />
          </p>
          <div className="strip">
            {PAST.map((d) => (
              <div key={d.day} className="strip-day">
                <Mark state={d.state} />
                {d.day}
              </div>
            ))}
            <div className="strip-day today">
              {today ? (
                <span className="mock-pop">
                  <Mark state="held" />
                </span>
              ) : (
                <Mark state="none" />
              )}
              수
            </div>
          </div>
        </section>
      </div>
    </Phone>
  );
}
