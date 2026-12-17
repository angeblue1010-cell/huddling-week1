import Link from "next/link";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { Duration } from "@/lib/ui/Duration";
import { Mark, type NightState } from "@/lib/ui/Mark";
import { StateScreen } from "@/lib/ui/StateScreen";

export type WeekNight = {
  /** "2026-12-16" */
  date: string;
  holds: number;
  opens: number;
  keptMinutes: number | null;
};

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

const BACK = (
  <NavLink href="/countdown" icon="back">
    오늘 밤
  </NavLink>
);

/** iOS 단축어 자동화 설정법 (docs/shortcuts.md) */
const SHORTCUTS_GUIDE = "https://github.com/angeblue1010-cell/huddling-week1/blob/main/docs/shortcuts.md";

function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const day = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return { m, d, day };
}

function stateOf(n: WeekNight): NightState {
  if (n.holds > 0) return "held";
  if (n.opens > 0) return "opened";
  return "none";
}

function subText(n: WeekNight): string {
  if (n.holds === 0 && n.opens === 0) return "기록 없음";
  const out = [];
  if (n.holds > 0) out.push(`${n.holds}번 멈췄어요`);
  if (n.opens > 0) out.push(`${n.opens}번 열었어요`);
  return out.join(" · ");
}

/** 권한 없음: 이 브라우저에는 로그인이 없어 기록을 볼 수 없을 때. 기록은 처음 시작한 브라우저에만 남는다 */
export function WeekNoSession() {
  return (
    <StateScreen
      kind="empty"
      title="이 브라우저엔 기록이 없어요."
      body="기록은 처음 시작한 브라우저에만 남아요. 거기서 열거나, 여기서 새로 시작해 주세요."
      action={
        <Link href="/goal" className="primary">
          새로 시작하기
        </Link>
      }
    />
  );
}

/**
 * S4 주간 기록 화면. 7일(오래된 밤 → 오늘 밤)을 받아 그린다.
 * 실제 화면(app/week)과 디자인 실험실(/drafts/lab)이 같이 쓴다.
 */
export function WeekView({ nights, error }: { nights: WeekNight[]; error?: boolean }) {
  const first = parts(nights[0].date);
  const last = parts(nights[nights.length - 1].date);
  const holds = nights.reduce((n, x) => n + x.holds, 0);
  const opens = nights.reduce((n, x) => n + x.opens, 0);
  const heldNights = nights.filter((x) => x.holds > 0).length;
  const kept = nights.filter((x) => x.keptMinutes !== null).map((x) => x.keptMinutes as number);
  const avgKept = kept.length ? Math.round(kept.reduce((a, b) => a + b, 0) / kept.length) : null;
  const range = first.m === last.m ? `${first.m}월 ${first.d}일 – ${last.d}일` : `${first.m}월 ${first.d}일 – ${last.m}월 ${last.d}일`;

  // 불러오기 실패: 빈 기록처럼 보이면 "기록이 지워졌나" 걱정하니, 따로 알리고 다시 불러오게 한다
  if (error) {
    return (
      <StateScreen
        kind="error"
        title="기록을 못 불러왔어요."
        body={"기록은 그대로 있어요. 인터넷 연결을 확인하고 다시\u00a0불러와 주세요."}
        action={
          <a href="/week" className="primary">
            다시 불러오기
          </a>
        }
        // 돌아가는 길은 위 줄 '오늘 밤' 하나로 충분하다 (같은 곳으로 가는 링크를 두 번 두지 않는다)
        top={<TopBar left={BACK} />}
      />
    );
  }

  const empty = holds === 0 && opens === 0;
  // 열기만 하고 한 번도 못 내려놓은 주: "0번 멈췄네요"라고 세어 주지 않고, 할 수 있는 것 하나만 말한다
  const noHold = !empty && holds === 0;
  const strip = nights.map((n, i) => (
    <div key={n.date} className={i === nights.length - 1 ? "strip-day today" : "strip-day"}>
      <Mark state={stateOf(n)} />
      {parts(n.date).day}
    </div>
  ));

  return (
    <div className="page week">
      <TopBar left={BACK} right={<span className="caption">{range}</span>} />
      <header className="intro rise">
        <h1 className="title">
          이번 주
          <br />
          {empty ? "아직 기록이 없어요." : noHold ? "아직 못 멈췄어요." : `${holds}번 멈췄네요.`}
        </h1>
        {!empty && (
          <p className="body">
            {noHold ? "오늘 밤엔 한 번만 내려놓아 봐요." : opens > 0 ? `그래도 연 건 ${opens}번이에요.` : "한 번도 안 열었어요."}
          </p>
        )}
      </header>

      {empty ? (
        <section className="card empty-card rise">
          <div className="strip flush">{strip}</div>
          {/* 제목이 이미 '기록이 없어'라고 말하므로 카드에는 어떻게 쌓이는지만 */}
          <div className="stack">
            <p className="body">{"인스타·유튜브를 열 때 3초 화면이 뜨면, 그\u00a0밤이 여기에 하나씩 쌓여요."}</p>
            {/* 기록이 안 쌓이는 가장 흔한 이유는 단축어 자동화를 아직 안 만든 것 */}
            <a href={SHORTCUTS_GUIDE} target="_blank" rel="noopener noreferrer" className="text-button inline">
              3초 화면 켜는 법
              {/* 앱 밖(설명서)으로 나가는 링크 */}
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 16L16 8M9.5 8H16v6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </section>
      ) : (
        <>
          {/* 지킨 잠이 하나도 없으면(못 멈춘 주, 낮에만 멈춘 주) 빈 숫자 대신 7일 줄만 */}
          <section className="card rise" aria-label={avgKept === null ? "내려놓은 밤" : "평균 지킨 잠"}>
            {/* 한 번도 못 멈춘 주에 '7일 중 0일'을 또 세지 않는다 */}
            {heldNights > 0 && (
              <div className="card-head">
                <p className="caption">{avgKept === null ? "내려놓은 밤" : "평균 지킨 잠"}</p>
                <span className="badge">7일 중 {heldNights}일</span>
              </div>
            )}
            {avgKept !== null && (
              <p className="display sm">
                <Duration minutes={avgKept} />
              </p>
            )}
            <div className={avgKept === null ? "strip flush" : "strip"}>{strip}</div>
          </section>

          <section className="stack rise">
            <h2 className="heading">기록</h2>
            <ul className="rows">
              {[...nights].reverse().map((n) => {
                const p = parts(n.date);
                const state = stateOf(n);
                return (
                  <li key={n.date} className={state === "held" ? "row" : "row dim"}>
                    <Mark state={state} size="small" />
                    <div className="row-main">
                      <span className="row-day">
                        {p.day}요일<span className="row-date">{`${p.m}.${String(p.d).padStart(2, "0")}`}</span>
                      </span>
                      <span className="row-sub">{subText(n)}</span>
                    </div>
                    {n.keptMinutes !== null && (
                      <span className="row-kept">
                        <Duration minutes={n.keptMinutes} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
