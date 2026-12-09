import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** 지금 로그인한 사람의 ID. 없으면 null. */
export async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return (data?.claims?.sub as string | undefined) ?? null;
}

/** 로그인이 필요한 화면에서 쓴다. 로그인하지 않았으면 목표 설정 화면으로 보낸다. */
export async function requireUserId(): Promise<string> {
  const userId = await getUserId();
  if (!userId) redirect("/goal");
  return userId;
}
