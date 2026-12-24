// RLS 점검: 수면 목표와 브레이크 기록은 본인 말고 아무도 볼 수 없는가 (docs/slices.md, decisions.md D7)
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
const check = (name, expected, actual, pass) =>
  results.push({ 점검: name, 기대: expected, 실제: actual, 결과: pass ? "✅ 통과" : "❌ 실패" });
const n = (rows) => `${rows?.length ?? 0}건`;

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

// ── S1 sleep_goals ─────────────────────────────
const { error: gErr } = await A.from("sleep_goals").insert({ wake_time: "07:00", min_sleep_minutes: 360 });
check("[목표] A가 자기 목표 저장", "성공", gErr ? `오류 ${gErr.code}` : "성공", !gErr);

const { data: gA } = await A.from("sleep_goals").select("user_id").eq("user_id", a.user.id);
check("[목표] A가 자기 목표 읽기", "1건", n(gA), gA?.length === 1);

const { error: gAnonErr, data: gAnon } = await anon.from("sleep_goals").select("user_id");
check("[목표] 로그인 안 한 요청이 읽기", "거부", gAnonErr ? `거부 (${gAnonErr.code})` : n(gAnon), !!gAnonErr || gAnon.length === 0);

const { data: gB } = await B.from("sleep_goals").select("user_id").eq("user_id", a.user.id);
check("[목표] B가 A의 목표 읽기", "0건", n(gB), (gB?.length ?? 0) === 0);

const { data: gBUpd } = await B.from("sleep_goals").update({ wake_time: "04:00" }).eq("user_id", a.user.id).select("user_id");
check("[목표] B가 A의 목표 고치기", "0건 바뀜", `${gBUpd?.length ?? 0}건 바뀜`, (gBUpd?.length ?? 0) === 0);

const { error: gSpoof } = await B.from("sleep_goals").insert({ user_id: a.user.id, wake_time: "04:00", min_sleep_minutes: 240 });
check("[목표] B가 A 이름으로 목표 쓰기", "거부", gSpoof ? `거부 (${gSpoof.code})` : "들어감", !!gSpoof);

// ── S3 brake_events ────────────────────────────
const { data: ev, error: evErr } = await A.from("brake_events")
  .insert({ app: "instagram", choice: "hold", sleep_left_minutes: 372 })
  .select("id")
  .single();
check("[브레이크] A가 기록 쓰기", "성공", evErr ? `오류 ${evErr.code}` : "성공", !evErr);

const { error: evAnonErr, data: evAnon } = await anon.from("brake_events").select("id");
check("[브레이크] 로그인 안 한 요청이 읽기", "거부", evAnonErr ? `거부 (${evAnonErr.code})` : n(evAnon), !!evAnonErr || evAnon.length === 0);

const { data: evB } = await B.from("brake_events").select("id").eq("id", ev?.id);
check("[브레이크] B가 A의 기록 읽기", "0건", n(evB), (evB?.length ?? 0) === 0);

const { error: evSpoof } = await B.from("brake_events").insert({ user_id: a.user.id, app: "youtube", choice: "open", sleep_left_minutes: 10 });
check("[브레이크] B가 A 이름으로 기록 쓰기", "거부", evSpoof ? `거부 (${evSpoof.code})` : "들어감", !!evSpoof);

const { error: evUpdErr, data: evUpd } = await A.from("brake_events").update({ choice: "open" }).eq("id", ev?.id).select("id");
check("[브레이크] A가 자기 기록 고치기", "거부 (쌓기만)", evUpdErr ? `거부 (${evUpdErr.code})` : `${evUpd.length}건 바뀜`, !!evUpdErr || evUpd.length === 0);

const { error: evDelErr, data: evDel } = await A.from("brake_events").delete().eq("id", ev?.id).select("id");
check("[브레이크] A가 자기 기록 지우기", "거부 (쌓기만)", evDelErr ? `거부 (${evDelErr.code})` : `${evDel.length}건 지워짐`, !!evDelErr || evDel.length === 0);

// ── S4 weekly_nights ───────────────────────────
const { data: wA } = await A.from("weekly_nights").select("holds");
check("[주간] A가 자기 주간 기록 읽기", "1건", n(wA), wA?.length === 1);

const { data: wB } = await B.from("weekly_nights").select("user_id").eq("user_id", a.user.id);
check("[주간] B가 A의 주간 기록 읽기", "0건", n(wB), (wB?.length ?? 0) === 0);

// ── 방문 기록 visits (읽기만 확인한다. 쓰면 실제 방문 수에 섞인다) ──
for (const [who, client] of [["로그인 안 한 요청", anon], ["로그인한 A", A]]) {
  for (const table of ["visits", "visits_by_channel"]) {
    const { error, data } = await client.from(table).select("source").limit(1);
    // 42501 = 권한 없음. 표가 아직 없어서 나는 오류를 통과로 세지 않는다
    check(`[방문] ${who}이 ${table} 읽기`, "거부", error ? `오류 (${error.code})` : n(data), error?.code === "42501");
  }
}

// 정리: A의 목표만 지울 수 있다 (브레이크 기록은 쌓기만 하므로 사용자 삭제 시 함께 지워진다)
await A.from("sleep_goals").delete().eq("user_id", a.user.id);

console.table(results);
const failed = results.filter((r) => r.결과.includes("실패")).length;
console.log(
  failed
    ? `\n❌ ${failed}개 실패`
    : `\n✅ ${results.length}개 모두 통과: 수면 목표와 브레이크 기록은 본인 말고 아무도 볼 수 없습니다.`,
);
process.exit(failed ? 1 : 0);
