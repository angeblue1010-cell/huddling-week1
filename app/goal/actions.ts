"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";

export type GoalState = { error?: string };

/** S1 목표 설정: 처음이면 익명으로 로그인하고, 기상 시각·최소 수면시간을 저장한다. */
export async function saveGoal(_prev: GoalState, formData: FormData): Promise<GoalState> {
  const wakeTime = String(formData.get("wake_time") ?? "");
  const minSleep = Number(formData.get("min_sleep_minutes"));
  if (!/^\d{2}:\d{2}$/.test(wakeTime)) return { error: "일어날 시각을 골라 주세요." };
  if (!Number.isInteger(minSleep) || minSleep < 180 || minSleep > 720) {
    return { error: "최소 수면시간은 3~12시간 사이로 골라 주세요." };
  }

  const supabase = await createClient();
  let userId = await getUserId();
  if (!userId) {
    // 가입 없이 바로 시작 (decisions.md D5)
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) return { error: "지금은 저장이 안 돼요. 잠시 뒤에 다시 눌러 주세요." };
    userId = data.user.id;
  }

  const { error } = await supabase
    .from("sleep_goals")
    .upsert({ user_id: userId, wake_time: wakeTime, min_sleep_minutes: minSleep, updated_at: new Date().toISOString() });
  if (error) return { error: "저장하지 못했어요. 다시 눌러 주세요." };

  redirect("/countdown");
}
