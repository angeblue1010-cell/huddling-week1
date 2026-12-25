import { Openers } from "@/app/countdown/Openers";
import { NavLink, TopBar } from "@/lib/ui/TopBar";

/**
 * 안드로이드에서 연 '저절로 뜨게 하기'·'홈 화면에 두기' (decisions.md D27).
 * 따라 할 수 없는 순서를 보여 주지 않는다: 아직 안 된다고 말하고, 지금 되는 길을 바로 준다
 */
export function AndroidScreen({ title }: { title: string }) {
  return (
    <div className="page docked setup">
      <TopBar
        left={
          <NavLink href="/countdown" icon="back">
            오늘 밤
          </NavLink>
        }
      />
      <header className="intro rise">
        <h1 className="title">{title}</h1>
        <p className="body">아직 아이폰에서만 돼요. 안드로이드에서는 자랏에서 앱을 열면 3초 멈춰 드려요.</p>
      </header>
      <div className="dock">
        <div className="openers-head">
          <p className="caption">3초 멈추고 열기</p>
        </div>
        <Openers />
      </div>
    </div>
  );
}
