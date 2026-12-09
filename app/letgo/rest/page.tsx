import { requireUserId } from "@/lib/auth";

/**
 * 내려놓은 뒤에는 더 볼 화면이 하나도 없다 (PRD 지킬 것 2, decisions.md D7).
 * 버튼·링크·추천을 두지 않는다.
 */
export default async function RestPage() {
  await requireUserId();

  return (
    <div className="page center rest">
      <h1>내려놓았어요.</h1>
      <p className="muted">
        이제 폰을 내려놓고 눈을 감아도 돼요.
        <br />
        이 걱정은 내일 낮에 다시 꺼내 볼 수 있어요.
      </p>
    </div>
  );
}
