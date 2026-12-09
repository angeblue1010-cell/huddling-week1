import { requireUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatSeoul, isNight } from "@/lib/time";
import { SortForm } from "./SortForm";

export default async function SortPage() {
  await requireUserId();

  // 밤에는 걱정 목록을 다시 펼치지 않는다 (PRD 지킬 것 2)
  if (isNight()) {
    return (
      <div className="page center rest">
        <h1>낮에 다시 와요.</h1>
        <p className="muted">밤에는 걱정을 다시 꺼내 보지 않아요.</p>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: worries, error } = await supabase
    .from("worries")
    .select("id, content, created_at")
    .is("sorted_at", null)
    .order("created_at", { ascending: true });

  return (
    <div className="page">
      <h1>어젯밤 내려놓은 걱정</h1>
      {error && <p className="error">걱정을 불러오지 못했어요.</p>}
      {worries && worries.length === 0 && <p className="muted">정리할 걱정이 없어요.</p>}
      <ul className="list">
        {worries?.map((w) => (
          <li key={w.id} className="card">
            <p className="muted">{formatSeoul(w.created_at)}</p>
            <p>{w.content}</p>
            <SortForm id={w.id} />
          </li>
        ))}
      </ul>
    </div>
  );
}
