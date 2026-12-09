"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type StartState = { error?: string };

/** S1 들어오기: 가입 없이 익명으로 로그인하고 바로 걱정 쓰는 화면으로 간다. (decisions.md D4) */
export async function start(_prev: StartState): Promise<StartState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInAnonymously();
  if (error) {
    return { error: "지금은 시작할 수 없어요. 잠시 뒤 다시 눌러 주세요." };
  }
  redirect("/letgo");
}
