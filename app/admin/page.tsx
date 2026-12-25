import type { Metadata } from "next";
import { cookies } from "next/headers";
import { createAnonClient } from "@/lib/supabase/anon";
import { AdminError, AdminView } from "./AdminView";
import { Gate } from "./Gate";
import { ADMIN_COOKIE, MINE_COOKIE, RANGES, readRange, type Stats } from "./stats";

// 주소에 든 설정 링크가 다른 사이트로 새지 않게 한다. no-referrer 는 화면이 준비되기 전에 누른 요청의 출처까지 비워 서버가 거절한다
export const metadata: Metadata = { title: "관리자", robots: { index: false, follow: false }, referrer: "same-origin" };

/** 관리자 화면: 방문과 쓴 기록을 합친 숫자로만 본다 (docs/decisions.md D26) */
export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const { setup, range: raw } = await searchParams;
  if (typeof setup === "string" && setup) return <Gate code={setup} />;

  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (!token) return <Gate />;

  const range = readRange(raw);
  const days = RANGES.find((r) => r.key === range)!.days;
  const { data, error } = await createAnonClient().rpc("admin_stats", { token, days });
  if (error) {
    console.error("관리자 숫자 읽기 실패", error.code, error.message);
    return <AdminError />;
  }
  // 30일이 지났거나 비밀번호를 새로 정한 뒤
  if (!data) return <Gate />;
  // 방금 지운 쿠키는 이번 응답까지 빈 값으로 남아 있다. 있는지가 아니라 값이 있는지를 본다
  return <AdminView stats={data as Stats} range={range} mine={Boolean(jar.get(MINE_COOKIE)?.value)} />;
}
