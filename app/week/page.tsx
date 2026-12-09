import Link from "next/link";
import { requireUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDuration } from "@/lib/sleep";

type Night = { night: string; holds: number; opens: number; kept_minutes: number | null };

/** 한국 시간 기준 '오늘 밤'의 날짜에서 days일 전 (정오 전이면 어젯밤이 오늘 밤) */
function nightDate(daysAgo: number): string {
  const seoul = new Date(Date.now() + 9 * 3600 * 1000 - 12 * 3600 * 1000);
  seoul.setUTCDate(seoul.getUTCDate() - daysAgo);
  return seoul.toISOString().slice(0, 10);
}

function nightLabel(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${m}월 ${d}일 밤`;
}

/** S4 주간 방어 기록: 지난 7일 밤 동안 참은 횟수와 지킨 수면시간 */
export default async function WeekPage() {
  await requireUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("weekly_nights")
    .select("night, holds, opens, kept_minutes")
    .gte("night", nightDate(6))
    .order("night", { ascending: false });

  const nights = (data ?? []) as Night[];
  const holds = nights.reduce((n, x) => n + x.holds, 0);
  const opens = nights.reduce((n, x) => n + x.opens, 0);
  const kept = nights.filter((x) => x.kept_minutes !== null).map((x) => x.kept_minutes as number);
  const avgKept = kept.length ? Math.round(kept.reduce((a, b) => a + b, 0) / kept.length) : null;

  return (
    <div className="page">
      <h1>이번 주 방어 기록</h1>
      {error && <p className="error">기록을 불러오지 못했어요.</p>}

      <div className="stats">
        <div className="card stat">
          <p className="muted">참은 횟수</p>
          <p className="big">{holds}</p>
        </div>
        <div className="card stat">
          <p className="muted">그래도 연 횟수</p>
          <p className="big">{opens}</p>
        </div>
      </div>
      <div className="card stat">
        <p className="muted">평균 지킨 수면시간</p>
        <p className="big">{avgKept === null ? "—" : formatDuration(avgKept)}</p>
        <p className="muted">마지막으로 폰을 내려놓은 순간 남아 있던 시간이에요.</p>
      </div>

      {nights.length === 0 ? (
        <p className="muted">아직 브레이크 기록이 없어요.</p>
      ) : (
        <ul className="list">
          {nights.map((n) => (
            <li key={n.night} className="card night">
              <p>{nightLabel(n.night)}</p>
              <p className="muted">
                참음 {n.holds} · 열기 {n.opens}
                {n.kept_minutes !== null && ` · 지킨 수면 ${formatDuration(n.kept_minutes)}`}
              </p>
            </li>
          ))}
        </ul>
      )}

      <nav className="quiet-links">
        <Link href="/countdown">카운트다운</Link>
      </nav>
    </div>
  );
}
