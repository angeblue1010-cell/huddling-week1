import { TopBar, NavLink } from "@/lib/ui/TopBar";

/** 설정 안내는 거의 바로 뜬다. 그 사이에도 위 줄과 제목 자리는 그대로 둔다 */
export default function Loading() {
  return (
    <div className="page docked setup" aria-busy="true">
      <TopBar
        left={
          <NavLink href="/countdown" icon="back">
            오늘 밤
          </NavLink>
        }
      />
      <header className="intro">
        <h1 className="title">저절로 뜨게 하기</h1>
      </header>
    </div>
  );
}
