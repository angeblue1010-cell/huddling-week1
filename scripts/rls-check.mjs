// RLS 점검: 내려놓은 걱정은 본인 말고 아무도 볼 수 없는가 (PRD 지킬 것 3, docs/slices.md)
// 실행: npm run rls:check   (.env.local 의 Supabase URL·publishable key 사용)
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error(".env.local 에 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 넣어 주세요.");
  process.exit(1);
}

const newClient = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const results = [];
function check(name, expected, actual, pass) {
  results.push({ 점검: name, 기대: expected, 실제: actual, 결과: pass ? "✅ 통과" : "❌ 실패" });
}

// 사용자 A, B 를 익명으로 만든다
const A = newClient();
const B = newClient();
const anon = newClient();
const { data: a, error: ea } = await A.auth.signInAnonymously();
const { data: b, error: eb } = await B.auth.signInAnonymously();
if (ea || eb) {
  console.error("익명 로그인 실패. Supabase > Authentication > Sign In / Providers 에서 Anonymous sign-ins 를 켜 주세요.", ea ?? eb);
  process.exit(1);
}
console.log(`사용자 A: ${a.user.id}\n사용자 B: ${b.user.id}\n`);

// 1. A 가 자기 걱정 쓰기
const { data: ins, error: insErr } = await A.from("worries").insert({ content: "RLS 점검용 걱정 (A)" }).select("id, user_id").single();
check("A가 자기 걱정 쓰기", "성공", insErr ? `오류: ${insErr.message}` : "성공", !insErr && ins.user_id === a.user.id);
const worryId = ins?.id;

// 2. A 가 자기 걱정 읽기
const { data: aRead } = await A.from("worries").select("id").eq("id", worryId);
check("A가 자기 걱정 읽기", "1건", `${aRead?.length ?? 0}건`, aRead?.length === 1);

// 3. 로그인 안 한 요청이 읽기
const { data: anonRead, error: anonErr } = await anon.from("worries").select("id");
check("로그인 안 한 요청이 읽기", "0건 또는 거부", anonErr ? `거부 (${anonErr.code})` : `${anonRead.length}건`, anonErr || anonRead.length === 0);

// 4. B 가 A 의 걱정 읽기
const { data: bRead } = await B.from("worries").select("id, content").eq("id", worryId);
check("B가 A의 걱정 읽기", "0건", `${bRead?.length ?? 0}건`, (bRead?.length ?? 0) === 0);

// 5. B 가 전체 목록 읽기
const { data: bAll } = await B.from("worries").select("id, user_id");
const leaked = (bAll ?? []).filter((r) => r.user_id !== b.user.id).length;
check("B가 전체 목록 읽기 (남의 것)", "0건", `${leaked}건`, leaked === 0);

// 6. B 가 A 의 걱정 고치기
const { data: bUpd } = await B.from("worries").update({ content: "B가 바꿈" }).eq("id", worryId).select("id");
check("B가 A의 걱정 고치기", "0건 바뀜", `${bUpd?.length ?? 0}건 바뀜`, (bUpd?.length ?? 0) === 0);

// 7. B 가 A 의 걱정 지우기
const { data: bDel } = await B.from("worries").delete().eq("id", worryId).select("id");
check("B가 A의 걱정 지우기", "0건 지워짐", `${bDel?.length ?? 0}건 지워짐`, (bDel?.length ?? 0) === 0);

// 8. B 가 user_id 를 A 로 바꿔 쓰기
const { error: spoofErr } = await B.from("worries").insert({ content: "A인 척", user_id: a.user.id });
check("B가 A 이름으로 쓰기", "거부", spoofErr ? `거부 (${spoofErr.code})` : "들어감", !!spoofErr);

// 9. B 가 잠든 시각 결과(sleep_results) 에서 A 것 읽기
await A.from("worries").update({ slept_at: new Date(Date.now() + 10 * 60000).toISOString() }).eq("id", worryId);
const { data: bRes } = await B.from("sleep_results").select("id").eq("id", worryId);
check("B가 A의 수면 결과 읽기", "0건", `${bRes?.length ?? 0}건`, (bRes?.length ?? 0) === 0);

// 10. A 의 걱정이 그대로인지 다시 확인
const { data: after } = await A.from("worries").select("content").eq("id", worryId).single();
check("A의 걱정이 그대로인가", "원래 내용", after?.content ?? "(없음)", after?.content === "RLS 점검용 걱정 (A)");

// 정리: 점검용 걱정 지우기
await A.from("worries").delete().eq("id", worryId);

console.table(results);
const failed = results.filter((r) => r.결과.includes("실패")).length;
console.log(failed ? `\n❌ ${failed}개 실패` : `\n✅ ${results.length}개 모두 통과: 내려놓은 걱정은 본인 말고 아무도 볼 수 없습니다.`);
process.exit(failed ? 1 : 0);
