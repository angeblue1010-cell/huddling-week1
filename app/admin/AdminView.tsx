import Link from "next/link";
import { Mark } from "@/lib/ui/Mark";
import { StateScreen } from "@/lib/ui/StateScreen";
import { TopBar } from "@/lib/ui/TopBar";
import { logout, toggleMine } from "./actions";
import { DayBars } from "./DayBars";
import { channelRows, dayName, RANGES, type Range, type Stats } from "./stats";

// 이날부터가 링크를 올린 뒤의 기록이다. 그 전에는 만들면서 시험한 목표와 3초 화면이 섞여 있다
const OPENED = "2026-12-25";
const HERO: Record<Range, string> = { today: "오늘 방문", week: "최근 7일 방문", all: "지금까지 방문" };

export function AdminError() {
  return (
    <StateScreen
      kind="error"
      title="숫자를 못 불러왔어요."
      body="기록은 그대로 있어요. 잠시 뒤에 다시 불러와 주세요."
      action={
        <a href="/admin" className="primary">
          다시 불러오기
        </a>
      }
    />
  );
}

/** 관리자 화면. 실제 화면(app/admin)과 디자인 실험실이 같이 쓴다. mine: 이 기기 방문을 세지 않는 중 */
export function AdminView({ stats, range, mine }: { stats: Stats; range: Range; mine?: boolean }) {
  const channels = channelRows(stats.sources);
  const most = Math.max(1, ...channels.map((c) => c.visits));
  const chosen = stats.holds + stats.opens;
  const days = RANGES.find((r) => r.key === range)!.days;
  const mixed = days === null || shift(stats.today, 1 - days) < OPENED;
  const used = stats.daily.filter((d) => d.visits + d.holds + d.opens > 0).reverse();

  return (
    <div className="page">
      <TopBar
        right={
          <form action={logout}>
            <button className="nav-link none">나가기</button>
          </form>
        }
      />
      <nav className="segment three rise" aria-label="기간">
        {RANGES.map((r) => (
          <Link key={r.key} href={`/admin?range=${r.key}`} replace scroll={false} aria-current={r.key === range ? "page" : undefined}>
            {r.label}
          </Link>
        ))}
      </nav>

      <header className="intro rise">
        <h1 className="eyebrow">{HERO[range]}</h1>
        <p className="display">
          {stats.visits.toLocaleString("ko-KR")}
          <span className="unit">번</span>
        </p>
      </header>

      <section className="card rise">
        <h2 className="caption">어디서 왔나</h2>
        <ul className="bars">
          {channels.map((c) => (
            <li key={c.source}>
              <span className="bar-name">{c.name}</span>
              <span className="bar-line">{c.visits > 0 && <span style={{ width: `${(c.visits / most) * 100}%` }} />}</span>
              <span className="bar-count">{c.visits.toLocaleString("ko-KR")}번</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card rise">
        <DayBars daily={stats.daily} />
      </section>

      <section className="card rise">
        <h2 className="caption">써 본 사람</h2>
        <ul className="counts">
          <li>
            목표를 처음 정한 사람<b>{stats.goals.toLocaleString("ko-KR")}명</b>
          </li>
          <li>
            3초 화면을 써 본 사람<b>{stats.people.toLocaleString("ko-KR")}명</b>
          </li>
        </ul>
        {mixed && <p className="caption">{dayName(OPENED)} 전 기록에는 만들면서 시험한 것도 섞여 있어요.</p>}
      </section>

      <section className="card rise">
        <div className="card-head">
          <h2 className="caption">3초 화면에서 고른 것</h2>
          {chosen > 0 && <span className="badge">내려놓은 비율 {Math.round((stats.holds / chosen) * 100)}%</span>}
        </div>
        <ul className="counts">
          <li>
            <span aria-hidden="true">
              <Mark state="held" size="small" />
            </span>
            폰 내려놓기<b>{stats.holds.toLocaleString("ko-KR")}번</b>
          </li>
          <li>
            <span aria-hidden="true">
              <Mark state="opened" size="small" />
            </span>
            그래도 열기<b>{stats.opens.toLocaleString("ko-KR")}번</b>
          </li>
        </ul>
      </section>

      {used.length > 0 && (
        <details className="day-table rise">
          <summary className="text-button inline">날짜별 표로 보기</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">날짜</th>
                <th scope="col">방문</th>
                <th scope="col">내려놓기</th>
                <th scope="col">열기</th>
              </tr>
            </thead>
            <tbody>
              {used.map((d) => (
                <tr key={d.day}>
                  <th scope="row">{dayName(d.day)}</th>
                  <td>{d.visits}</td>
                  <td>{d.holds}</td>
                  <td>{d.opens}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}

      <form action={toggleMine} className="stack rise">
        <p className="caption">
          {mine
            ? "이 기기에서 들어간 방문은 세지 않고 있어요."
            : "내가 들어간 방문도 같이 세고 있어요. 빼려면 한 번만 눌러 주세요."}
        </p>
        <button className="text-button inline">{mine ? "이 기기 방문 다시 세기" : "이 기기 방문은 세지 않기"}</button>
      </form>
    </div>
  );
}

function shift(day: string, by: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
}
