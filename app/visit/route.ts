import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

const PAGES = ["/", "/try"];
const NAME = /^[a-z0-9][a-z0-9._-]{0,39}$/; // supabase/migrations/0004_visits.sql 의 check 와 같다
const BOT = /bot|crawl|spider|facebookexternalhit|headless/i;

/** 주소에 붙어 온 값은 누구나 바꿀 수 있다. 정해진 모양이 아니면 other로 모은다 */
function tidy(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const name = value.trim().toLowerCase().replace(/\s+/g, "-");
  return NAME.test(name) ? name : "other";
}

/**
 * 채널별 방문 기록 (docs/decisions.md D22). 201: 남김, 204: 세지 않는 방문, 400: 모양이 다름, 500: 저장 실패
 * 로그인 쿠키를 싣지 않고 저장해서, 방문이 어느 사용자의 것인지 이어지지 않는다.
 */
export async function POST(request: NextRequest) {
  // 내 컴퓨터와 미리보기 배포에서 열어 본 것은 세지 않는다
  if (process.env.VERCEL_ENV !== "production") return new Response(null, { status: 204 });
  if (BOT.test(request.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });
  if ((request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin") return new Response(null, { status: 204 });

  const body = await request.json().catch(() => null);
  if (!body || !PAGES.includes(body.page)) return new Response(null, { status: 400 });

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await supabase.from("visits").insert({
    page: body.page,
    source: tidy(body.source) ?? "direct",
    medium: tidy(body.medium),
    campaign: tidy(body.campaign),
  });
  if (error) {
    console.error("방문 기록 저장 실패", error.code, error.message);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 201 });
}
