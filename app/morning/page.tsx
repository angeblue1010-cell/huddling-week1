import { requireUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatSeoul } from "@/lib/time";
import { MorningForm } from "./MorningForm";

export default async function MorningPage() {
  await requireUserId();
  const supabase = await createClient();

  // 최근 24시간 안에 내려놓은 걱정 중 가장 마지막 것
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: last } = await supabase
    .from("worries")
    .select("id, created_at, slept_at")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { count: successCount } = await supabase
    .from("sleep_results")
    .select("id", { count: "exact", head: true })
    .eq("within_15min", true);

  return (
    <div className="page">
      <h1>좋은 아침이에요.</h1>
      {!last && <p className="muted">어젯밤 내려놓은 걱정이 없어요.</p>}
      {last && (
        <>
          <p className="muted">어젯밤 마지막으로 내려놓은 시각: {formatSeoul(last.created_at)}</p>
          {last.slept_at ? (
            <SleepResult createdAt={last.created_at} sleptAt={last.slept_at} />
          ) : (
            <MorningForm id={last.id} createdAt={last.created_at} />
          )}
        </>
      )}
      <p className="muted">지금까지 15분 안에 잠든 밤: {successCount ?? 0}번</p>
    </div>
  );
}

function SleepResult({ createdAt, sleptAt }: { createdAt: string; sleptAt: string }) {
  const minutes = Math.round((new Date(sleptAt).getTime() - new Date(createdAt).getTime()) / 60000);
  return (
    <div className="card">
      <p>
        내려놓은 뒤 <strong>{minutes}분</strong> 만에 잠들었어요. ({formatSeoul(sleptAt)})
      </p>
      {minutes <= 15 && <p className="muted">15분 안에 잠들었어요. 성공 1회로 셌어요.</p>}
    </div>
  );
}
