"use server";

import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";

export type BrakeApp = "instagram" | "youtube" | "other";
export type BrakeChoice = "hold" | "open";

/** S3: 브레이크에서 고른 결과와 그 순간 남아 있던 수면시간을 기록한다. */
export async function recordBrake(app: BrakeApp, choice: BrakeChoice, sleepLeftMinutes: number): Promise<{ ok: boolean }> {
  if (!(await getUserId())) return { ok: false };
  if (!["instagram", "youtube", "other"].includes(app) || !["hold", "open"].includes(choice)) return { ok: false };
  const minutes = Math.max(0, Math.min(1440, Math.floor(sleepLeftMinutes)));

  const supabase = await createClient();
  const { error } = await supabase.from("brake_events").insert({ app, choice, sleep_left_minutes: minutes });
  return { ok: !error };
}
