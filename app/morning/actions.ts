"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUserId } from "@/lib/auth";
import { sleptAtFrom } from "@/lib/time";

export type MorningState = { error?: string; minutes?: number };

/** S4 잠든 시각 적기: 어젯밤 마지막으로 내려놓은 걱정에 잠든 시각을 붙인다. */
export async function saveSleptAt(_prev: MorningState, formData: FormData): Promise<MorningState> {
  await requireUserId();

  const id = String(formData.get("id") ?? "");
  const createdAt = String(formData.get("created_at") ?? "");
  const sleptAt = sleptAtFrom(createdAt, String(formData.get("slept") ?? ""));
  if (!id || !sleptAt) return { error: "잠든 시각을 골라 주세요." };

  const minutes = Math.round((sleptAt.getTime() - new Date(createdAt).getTime()) / 60000);
  if (minutes > 12 * 60) return { error: "내려놓은 뒤 12시간이 넘었어요. 시각을 다시 확인해 주세요." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("worries")
    .update({ slept_at: sleptAt.toISOString() })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) return { error: "저장하지 못했어요. 다시 눌러 주세요." };

  revalidatePath("/morning");
  return { minutes };
}
