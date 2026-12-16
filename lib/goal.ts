import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Goal } from "@/lib/sleep";

/** 로그인한 사람의 수면 목표. 없으면 null. (S1에서 저장, S2·S3에서 읽음) */
export async function getGoal(): Promise<Goal | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("sleep_goals").select("wake_time, min_sleep_minutes").maybeSingle();
  // 읽기 실패를 '목표 없음'으로 넘기면 목표가 지워진 것처럼 목표 정하기로 보내 버린다. 오류로 알린다
  if (error) throw new Error("goal read failed");
  if (!data) return null;
  return { wakeTime: String(data.wake_time).slice(0, 5), minSleepMinutes: data.min_sleep_minutes };
}
