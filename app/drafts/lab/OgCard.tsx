import { Dial } from "@/lib/ui/Dial";
import { Check } from "@/lib/ui/Check";
import { Symbol } from "@/lib/ui/Symbol";

/** 링크 미리보기 이미지(app/opengraph-image.png)를 찍는 판. 켜진 3초 고리 버튼 + 워드마크 + 한 줄 */
export function OgCard() {
  return (
    <div className="og">
      <div>
        <p className="og-word">
          <Symbol size={84} lit={3} />
          자랏
        </p>
        <p className="og-line">앱 열기 전, 딱 3초.</p>
        <p className="og-sub">지금 자면 몇&nbsp;시간 잘 수 있는지 보여 주는 수면 제동 장치</p>
      </div>
      <span className="brake-dial lit og-dial">
        <Dial mode="done" />
        <span className="brake-core">
          <Check size={84} weight={2.4} />
        </span>
      </span>
    </div>
  );
}
