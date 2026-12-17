import "server-only";
import { createClient } from "@/lib/supabase/server";

/** 3초 화면을 한 번이라도 썼는지. 아직이면 카운트다운이 켜는 법을 먼저 권한다. 못 읽으면 쓴 것으로 본다 (권하지 않아도 앱은 그대로 쓸 수 있다) */
export async function hasUsedBrake(): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("brake_events").select("id").limit(1);
  return error || !data ? true : data.length > 0;
}
