import Link from "next/link";
import { Duration } from "@/lib/ui/Duration";
import { Dial } from "@/lib/ui/Dial";
import { Check } from "@/lib/ui/Check";
import { TopBar, Wordmark } from "@/lib/ui/TopBar";

const STEPS = [
  { title: "일어날 시각을 정해", body: "늦어도 누울 시각이 나와." },
  { title: "앱을 열면 3초 멈춰", body: "지금 자면 몇&nbsp;시간 자는지 보여 줘." },
  { title: "내려놓은 밤이 쌓여", body: "한 주에 몇 번 멈췄는지 봐." },
];

/** 처음 온 사람에게 보이는 첫 화면. 핵심 버튼은 '시작하기' 하나 */
export function Landing() {
  return (
    <div className="page docked landing">
      <TopBar left={<Wordmark href={null} />} right={<span className="caption">수면 제동 장치</span>} />

      <header className="hero rise">
        <h1 className="title hero">
          자려고 누웠는데
          <br />
          또 폰 보고 있지?
        </h1>
        <p className="lead">인스타·유튜브 열기 전, 딱 3초 멈춰 세워.</p>
      </header>

      {/* 실제 3초 멈춤 화면을 줄인 그림: 세 칸이 1초씩 차고, 버튼이 켜지는 6초를 되풀이한다 */}
      <figure className="card demo-card rise" aria-label="3초 멈춤 화면 미리보기: 인스타그램 열기 전에, 지금 자면 6시간 46분 잘 수 있어">
        <span className="pill">인스타그램 열기 전에</span>
        <p className="eyebrow">지금 자면</p>
        <p className="display sm">
          <Duration minutes={406} />
        </p>
        <span className="demo-button" aria-hidden="true">
          <span className="brake-dial sm">
            <Dial mode="demo" />
            <span className="brake-core demo-core">
              <Check size={34} weight={2.4} />
            </span>
          </span>
          <span className="demo-label">
            <span className="w3">3초만 기다려</span>
              <span className="w2">2초만 기다려</span>
              <span className="w1">1초만 기다려</span>
            <span className="go">폰 내려놓기</span>
          </span>
        </span>
      </figure>

      <section className="promise rise">
        <h2 className="title">막지 않고, 세운다.</h2>
        <p className="body">앱을 막지 않아. 열 때마다 3초만 세우고, 지금 자면 몇&nbsp;시간 잘 수 있는지 보여 줘. 그다음은 네가 골라.</p>
      </section>

      <ol className="steps rise">
        {STEPS.map((s, i) => (
          <li key={s.title} className="step">
            <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
            <div className="row-main">
              <p className="heading">{s.title}</p>
              <p className="caption">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="dock">
        <Link href="/goal" className="primary">
          시작하기
        </Link>
        <p className="caption">가입 없이 1분</p>
      </div>
    </div>
  );
}
