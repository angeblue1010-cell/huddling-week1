"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUserId } from "@/lib/auth";

export type LetGoState = { error?: string; content?: string };

const MAX = 500;

/** S2 걱정 내려놓기: 걱정 한 줄을 저장하고, 눈 감는 화면으로 보낸다. */
export async function letGo(_prev: LetGoState, formData: FormData): Promise<LetGoState> {
  await requireUserId();

  const content = String(formData.get("content") ?? "").trim();
  if (!content) return { error: "한 단어라도 적어 주세요." };
  if (content.length > MAX) return { error: `${MAX}자까지 적을 수 있어요.`, content };

  const supabase = await createClient();
  // user_id는 DB 기본값 auth.uid()로 채워지고, RLS가 본인 이름인지 다시 확인한다
  const { error } = await supabase.from("worries").insert({ content });
  if (error) return { error: "저장하지 못했어요. 다시 눌러 주세요.", content };

  redirect("/letgo/rest");
}
