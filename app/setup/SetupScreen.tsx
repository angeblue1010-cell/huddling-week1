import Link from "next/link";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { SetupSteps } from "./SetupSteps";

const TRY = "/brake?app=instagram&try=1";

/** 설정 안내 화면 전체. iphone: 단축어 앱이 있는 기기인지. 실제 화면과 실험실이 같이 쓴다 */
export function SetupScreen({ iphone }: { iphone: boolean }) {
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
        <h1 className="title">3초 화면 켜기</h1>
        <p className="body">{iphone ? "아이폰 단축어 앱에서 한 번만 만들면 돼요." : "아이폰에서만 켤 수 있어요. 아이폰 사파리로 자랏을 열어 주세요."}</p>
        {iphone && (
          <Link href={TRY} className="text-button inline">
            3초 화면 먼저 보기
          </Link>
        )}
      </header>
      <SetupSteps />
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
