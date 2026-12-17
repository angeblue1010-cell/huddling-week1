import Link from "next/link";
import { TopBar, Wordmark } from "@/lib/ui/TopBar";
import { BrakeDemo, GoalDemo, HomeDemo, WeekDemo } from "./landing/Demos";

/**
 * 핵심 기능 3개. 순서는 docs/slices.md의 흐름: S1 목표 정하기 → S3 3초 멈춤 → S4 주간 기록.
 * 3초 멈춤 화면 자체는 첫 화면 목업이 보여 주고, 둘째 기능은 그 화면이 언제 뜨는지(인스타를 누를 때)를 보여 준다.
 * S2 카운트다운(지금 자면 N시간)은 3초 화면의 숫자와 3번 목업의 첫 장면으로 보여 준다.
 * 글은 제목과 짧은 한 줄뿐. 나머지는 움직이는 목업이 보여 준다.
 */
const FEATURES = [
  {
    title: "일어날 시각만 정하면 돼",
    body: "늦어도 언제 누울지 바로 나와.",
    Demo: GoalDemo,
  },
  {
    title: "열기 전에 딱 3초 멈춰",
    body: "인스타를 누르면 3초 화면이 먼저 떠.",
    Demo: HomeDemo,
  },
  {
    title: "내려놓은 밤이 쌓여",
    body: "한 주에 몇 번 멈췄는지 보여 줘.",
    Demo: WeekDemo,
  },
];

/** 처음 온 사람에게 보이는 랜딩: 민트 첫 화면 → 핵심 기능 카드 3장 → 시작하기 한 번 더. 제목(h1)은 첫 화면에 하나 */
export function Landing() {
  return (
    <div className="landing">
      {/* 첫 화면: 가운데에 제목 · 한 줄 · 시작하기, 그 아래 움직이는 3초 멈춤 목업. 그림이나 무늬는 깔지 않는다 */}
      <section className="l-hero">
        <div className="l-wrap">
          <TopBar left={<Wordmark href={null} />} />
        </div>
        <div className="l-wrap l-hero-copy rise">
          <h1 className="title hero">
            자려고 누웠는데 <br />또 폰 보고 있지?
          </h1>
          <p className="lead">앱 열기 전에, 딱 3초 멈춰 줄게.</p>
          <Link href="/goal" className="primary">
            시작하기
          </Link>
        </div>
        <BrakeDemo />
      </section>

      <div className="l-features">
        {FEATURES.map(({ title, body, Demo }) => (
          <section key={title} className="l-feature">
            <div className="l-copy">
              <h2 className="title">{title}</h2>
              <p className="lead">{body}</p>
            </div>
            <Demo />
          </section>
        ))}
      </div>

      <section className="l-end l-wrap">
        <h2 className="title">
          오늘 밤부터,
          <br />딱 3초만.
        </h2>
        <Link href="/goal" className="primary">
          시작하기
        </Link>
      </section>
    </div>
  );
}
