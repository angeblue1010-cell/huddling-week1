import type { Metadata } from "next";
import { getUserId } from "@/lib/auth";
import { KEPT_MAX_MINUTES } from "@/lib/sleep";
import { createClient } from "@/lib/supabase/server";
import { WeekNoSession, WeekView, type WeekNight } from "./WeekView";

export const metadata: Metadata = { title: "이번 주 기록" };

type Row = { night: string; holds: number; opens: number; kept_minutes: number | null };

/** 한국 시간 기준 '오늘 밤'의 날짜에서 days일 전 (정오 전이면 어젯밤이 오늘 밤) */
function nightDate(daysAgo: number): string {
  const seoul = new Date(Date.now() + 9 * 3600 * 1000 - 12 * 3600 * 1000);
  seoul.setUTCDate(seoul.getUTCDate() - daysAgo);
  return seoul.toISOString().slice(0, 10);
}

/** S4 주간 방어 기록: 지난 7일 밤 동안 멈춘 횟수와 지킨 수면시간 */
export default async function WeekPage() {
  // 권한 없음: 이 브라우저에 로그인(익명)이 없으면 기록을 볼 수 없다. 말없이 목표 정하기로 보내지 않고 이유를 말한다
  if (!(await getUserId())) return <WeekNoSession />;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("weekly_nights")
    .select("night, holds, opens, kept_minutes")
    .gte("night", nightDate(6));

  const byDate = new Map(((data ?? []) as Row[]).map((r) => [r.night, r]));
  // 기록이 없는 밤도 빈 칸으로 넣어 늘 7일을 보여 준다
  const nights: WeekNight[] = [6, 5, 4, 3, 2, 1, 0].map((ago) => {
    const date = nightDate(ago);
    const r = byDate.get(date);
    // 낮에 내려놓은 것("16시간 남음")은 멈춘 횟수로만 세고, 지킨 잠과 평균에는 넣지 않는다
    const kept = r?.kept_minutes ?? null;
    return { date, holds: r?.holds ?? 0, opens: r?.opens ?? 0, keptMinutes: kept !== null && kept <= KEPT_MAX_MINUTES ? kept : null };
  });

  return <WeekView nights={nights} error={Boolean(error)} />;
}
