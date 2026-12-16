import Link from "next/link";
import { Duration } from "@/lib/ui/Duration";
import { Symbol } from "@/lib/ui/Symbol";

const STEPS = [
  { title: "일어날 시각을 정해", body: "늦어도 누울 시각이 나와." },
  { title: "앱을 열면 3초 멈춰", body: "지금 자면 몇 시간 자는지 보여 줘." },
  { title: "내려놓은 밤이 쌓여", body: "한 주에 몇 번 멈췄는지 봐." },
];

/** 처음 온 사람에게 보이는 첫 화면. 핵심 버튼은 '시작하기' 하나 */
export function Landing() {
  return (
    <div className="page landing rise">
      <p className="brand">
        <Symbol size={22} lit={1} />
        자랏
      </p>

      <header className="intro">
        <h1 className="title hero">
          자려고 누웠는데
          <br />
          또 폰 보고 있지?
        </h1>
        <p className="body">인스타·유튜브 열기 전, 딱 3초 멈춰 세워.</p>
      </header>

      <section className="card preview" aria-label="3초 멈춤 화면 미리보기">
        <Symbol size={32} lit={2} />
        <p className="caption">인스타그램 열기 전에, 잠깐</p>
        <p className="display">
          <Duration minutes={406} />
        </p>
        <p className="caption">지금 자면 잘 수 있는 시간</p>
      </section>

      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="step">
            <span className="step-num">{i + 1}</span>
            <div className="row-main">
              <p className="heading">{s.title}</p>
              <p className="caption">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="actions cta">
        <Link href="/goal" className="primary">
          시작하기
        </Link>
        <p className="caption">가입 없이 1분</p>
      </div>
    </div>
  );
}
