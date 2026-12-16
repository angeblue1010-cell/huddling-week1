import Link from "next/link";

/** 카운트다운 아래 보조 링크 둘. 실제 화면(/countdown)과 실험실 미리보기가 같이 쓴다 */
export function CountdownNav() {
  return (
    <nav className="links">
      <Link href="/week" className="text-button">
        주간 기록
      </Link>
      <Link href="/goal" className="text-button">
        목표 바꾸기
      </Link>
    </nav>
  );
}
