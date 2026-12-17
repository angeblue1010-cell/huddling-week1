import Link from "next/link";
import { NavLink, TopBar, Wordmark } from "@/lib/ui/TopBar";
import { BrakeDemo, GoalDemo, HomeDemo, WeekDemo } from "./landing/Demos";

/**
 * 핵심 기능 3개. 순서는 docs/slices.md의 흐름: S1 목표 정하기 → S3 3초 멈춤 → S4 주간 기록.
 * 3초 멈춤 화면 자체는 첫 화면 목업이 보여 주고, 둘째 기능은 그 화면이 언제 뜨는지(인스타를 누를 때)를 보여 준다.
 * S2 카운트다운(지금 자면 N시간)은 3초 화면의 숫자와 3번 목업의 첫 장면으로 보여 준다.
 * 라벨은 slices.md의 '누가, 언제'. 설명은 두 줄로 끊어 둔다.
 */
const FEATURES = [
  {
    who: "처음 연 날",
    title: "일어날 시각만 정하면 돼",
    body: [
      "기상 시각과 최소 수면시간을 고르면",
      "늦어도 누울 마지노선이 바로 나와.",
    ],
    Demo: GoalDemo,
  },
  {
    who: "밤, 인스타·유튜브를 열 때",
    title: "열기 전에 딱 3초 멈춰",
    body: [
      "인스타·유튜브를 누르면 3초 화면이 먼저 떠.",
      "지금 자면 몇 시간인지 본 다음, 열지 말지 골라.",
    ],
    Demo: HomeDemo,
  },
  {
    who: "낮, 한 주를 돌아볼 때",
    title: "내려놓은 밤이 쌓여",
    body: [
      "한 주에 몇 번 멈췄는지, 그 덕에",
      "지킨 잠이 평균 몇 시간인지 보여 줘.",
    ],
    Demo: WeekDemo,
  },
];

/** 처음 온 사람에게 보이는 랜딩: 민트 첫 화면 → 핵심 기능 카드 3장 → 시작하기 한 번 더. 제목(h1)은 첫 화면에 하나 */
export function Landing() {
  return (
    <div className="landing">
      <section className="l-hero">
        <div className="l-wrap">
          <TopBar left={<Wordmark href={null} />} right={<NavLink href="/goal">시작하기</NavLink>} />
        </div>
        <div className="l-wrap l-hero-grid">
          <div className="l-copy rise">
            <p className="l-label">잠 못 드는 20–30대를 위해</p>
            <h1 className="title hero">
              자려고 누웠는데
              <br />또 폰 보고 있지?
            </h1>
            <p className="lead">
              <strong>자랏</strong>은 인스타·유튜브를 열기 전에 딱 3초 멈춰서,
              <br />
              지금 자면 몇&nbsp;시간 잘 수 있는지 보여 주는 앱이야.
            </p>
            <div className="l-cta">
              <Link href="/goal" className="primary">
                시작하기
              </Link>
              <p className="caption">가입 없이 1분 · 이메일도 안 받아</p>
            </div>
          </div>
          <BrakeDemo />
        </div>
      </section>

      <div className="l-features">
        {FEATURES.map(({ who, title, body, Demo }) => (
          <section key={title} className="l-feature">
            <div className="l-copy">
              <p className="l-label">{who}</p>
              <h2 className="title">{title}</h2>
              <p className="lead">
                {body[0]}
                <br />
                {body[1]}
              </p>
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
        <p className="caption">가입 없이 1분 · 이메일도 안 받아</p>
      </section>
    </div>
  );
}
