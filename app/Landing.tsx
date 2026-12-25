import Link from "next/link";
import { TopBar, Wordmark } from "@/lib/ui/TopBar";
import { BrakeDemo, GoalDemo, HomeDemo, WeekDemo } from "./landing/Demos";
import { Reveal } from "./landing/Reveal";

/**
 * 핵심 기능 3개. 순서는 docs/slices.md의 흐름: S1 목표 정하기 → S3 3초 멈춤 → S4 주간 기록.
 * 3초 멈춤 화면 자체는 첫 화면 목업이 보여 주고, 둘째 기능은 그 화면이 언제 뜨는지(인스타를 누를 때)를 보여 준다.
 * S2 카운트다운(지금 자면 N시간)은 3초 화면의 숫자와 3번 목업의 첫 장면으로 보여 준다.
 * 글은 제목(두 줄)과 짧은 한 줄뿐. 나머지는 움직이는 목업이 보여 준다.
 */
const FEATURES = [
  {
    title: ["일어날 시각만", "정하면 돼요"],
    body: "늦어도 언제 누울지 바로 나와요.",
    Demo: GoalDemo,
  },
  {
    title: ["열기 전에", "딱 3초 멈춰요"],
    body: "인스타를 누르면 3초 화면이 먼저 떠요.",
    // 안드로이드에서는 저절로 뜨지 않는다. 못 하는 것을 된다고 하지 않는다 (decisions.md D27)
    android: "저절로 뜨는 건 아직 아이폰만 돼요.",
    Demo: HomeDemo,
  },
  {
    title: ["내려놓은", "밤이 쌓여요"],
    body: "한 주에 몇 번 멈췄는지 보여 드려요.",
    Demo: WeekDemo,
  },
];

/** 핵심 버튼. 목표를 이미 정한 사람에게 튜토리얼부터 다시 시키지 않는다 */
function Start({ started }: { started?: boolean }) {
  return (
    <Link href={started ? "/countdown" : "/try"} className="primary">
      {started ? "오늘 밤 보기" : "시작하기"}
    </Link>
  );
}

/** 랜딩: 민트 첫 화면 → 기능 섹션 3개 → 시작하기 한 번 더 → 맨 아래 이름 한 줄. 제목(h1)은 첫 화면에 하나. started: 이미 목표를 정한 사람. android: 저절로 뜨지 않는 기기 */
export function Landing({ started, android }: { started?: boolean; android?: boolean }) {
  return (
    <div className="landing">
      {/* 첫 화면: 가운데에 제목 · 한 줄 · 시작하기, 그 아래 움직이는 3초 멈춤 목업. 그림이나 무늬는 깔지 않는다 */}
      <section className="l-hero">
        <div className="l-wrap">
          <TopBar left={<Wordmark href={null} />} />
        </div>
        <div className="l-wrap l-hero-copy rise">
          <h1 className="title hero">
            자려고 누웠는데 <br />또 폰 보고 있죠?
          </h1>
          <p className="lead">{android ? "자랏에서 앱을 열면, 딱 3초 멈춰 드릴게요." : "앱 열기 전에, 딱 3초 멈춰 드릴게요."}</p>
          <Start started={started} />
        </div>
        <BrakeDemo />
      </section>

      {/* 기능 섹션: 카드로 묶지 않고 크게 띄운다. PC에서는 글과 목업 판이 좌우로 번갈아 놓인다 */}
      <div className="l-wrap">
        {FEATURES.map(({ title, body, android: androidBody, Demo }, i) => (
          <Reveal key={body} as="section" className={i % 2 ? "l-sec flip" : "l-sec"}>
            <div className="l-copy">
              <h2 className="title">
                {title[0]}
                <br />
                {title[1]}
              </h2>
              <p className="lead">{(android && androidBody) || body}</p>
            </div>
            <div className="l-panel">
              <Demo />
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal as="section" className="l-end l-wrap">
        <h2 className="title">
          오늘 밤부터,
          <br />딱 3초만.
        </h2>
        <Start started={started} />
      </Reveal>

      {/* 맨 아래 한 줄: 이름만. 더 읽을 것은 두지 않는다 */}
      <footer className="l-wrap">
        <div className="l-foot">
          <Wordmark href={null} />
          <span className="caption">© 2026 자랏</span>
        </div>
      </footer>
    </div>
  );
}
