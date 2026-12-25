import Link from "next/link";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import type { Place } from "@/lib/place";
import { AndroidScreen } from "./AndroidScreen";
import { SetupSteps } from "./SetupSteps";

const TRY = "/brake?app=instagram&try=1";

const LEAD: Record<Exclude<Place, "android">, string> = {
  iphone: "한 번만 연결하면 앱을 열 때마다 3초 화면이 먼저 떠요.",
  "in-app": "여기서는 받을 수 없어요. 메뉴에서 사파리로 열어 주세요.",
  other: "아이폰에서만 켤 수 있어요. 아이폰 사파리로 자랏을 열어 주세요.",
};

/** 설정 안내 화면 전체. place: 아이폰 브라우저 / 아이폰의 다른 앱 안에서 열린 창 / 안드로이드 / 컴퓨터. 실제 화면과 실험실이 같이 쓴다 */
export function SetupScreen({ place }: { place: Place }) {
  if (place === "android") return <AndroidScreen title="저절로 뜨게 하기" />;
  const iphone = place === "iphone";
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
        <h1 className="title">저절로 뜨게 하기</h1>
        <p className="body">{LEAD[place]}</p>
        {iphone && (
          <Link href={TRY} className="text-button inline">
            3초 화면 먼저 보기
          </Link>
        )}
      </header>
      <SetupSteps canGet={iphone} />
      <div className="dock">
        {iphone ? (
          // 앱 주소는 화면 안 이동이 아니라 그대로 연다
          <a href="shortcuts://" className="primary">
            단축어 앱 열기
          </a>
        ) : (
          <Link href={TRY} className="primary">
            3초 화면 먼저 보기
          </Link>
        )}
      </div>
    </div>
  );
}
