import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Goal } from "@/lib/sleep";

/** 로그인한 사람의 수면 목표. 없으면 null. (S1에서 저장, S2·S3에서 읽음) */
export async function getGoal(): Promise<Goal | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("sleep_goals").select("wake_time, min_sleep_minutes").maybeSingle();
  if (!data) return null;
  return { wakeTime: String(data.wake_time).slice(0, 5), minSleepMinutes: data.min_sleep_minutes };
}
