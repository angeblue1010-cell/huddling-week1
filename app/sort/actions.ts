"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUserId } from "@/lib/auth";

export type SortState = { error?: string };

/** S3 다음 날 정리하기: 걱정 하나에 한 줄 메모를 붙이고 정리 끝으로 표시한다. */
export async function sortWorry(_prev: SortState, formData: FormData): Promise<SortState> {
  await requireUserId();

  const id = String(formData.get("id") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!id) return { error: "어떤 걱정인지 알 수 없어요." };
  if (note.length > 300) return { error: "메모는 300자까지 적을 수 있어요." };

  const supabase = await createClient();
  // RLS 때문에 남의 걱정 id를 보내도 바뀌는 줄이 없다
  const { data, error } = await supabase
    .from("worries")
    .update({ sorted_at: new Date().toISOString(), sorted_note: note || null })
    .eq("id", id)
    .is("sorted_at", null)
    .select("id");
  if (error || !data?.length) return { error: "정리하지 못했어요. 다시 눌러 주세요." };

  revalidatePath("/sort");
  return {};
}
