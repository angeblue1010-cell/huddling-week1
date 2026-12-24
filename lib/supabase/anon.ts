import "server-only";
import { createClient } from "@supabase/supabase-js";

/** 로그인 쿠키를 싣지 않는 연결. 방문 기록(D22)과 관리자 화면(D26)처럼 사용자와 이어지면 안 되는 곳에서 쓴다 */
export function createAnonClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
