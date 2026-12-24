import Link from "next/link";
import { APP_LABEL } from "@/app/brake/target";
import { HOME_APPS } from "@/app/landing/homeApps";
import type { Goal } from "@/lib/sleep";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { Countdown } from "./Countdown";

const APPS = ["instagram", "youtube"] as const;

/**
 * S2 화면 전체. 실제 화면과 실험실이 같이 쓴다.
 * auto: 앱을 열 때 3초 화면이 저절로 뜨는 사람(단축어를 켠 사람). 여기서 앱을 열면 3초 화면이 두 번 뜨므로 앱 버튼을 두지 않는다
 * used: 3초 화면을 한 번이라도 쓴 사람. 아직이면 볼 기록이 없으니 그 자리에 목표 바꾸기를 둔다
 */
export function CountdownScreen({ goal, auto, used }: { goal: Goal; auto?: boolean; used?: boolean }) {
  return (
    <div className="page docked">
      <TopBar
        right={
          auto ? (
            <NavLink href="/week">기록</NavLink>
          ) : used ? (
            <>
              <NavLink href="/goal" icon="none">
                목표
              </NavLink>
              <NavLink href="/week">기록</NavLink>
            </>
          ) : (
            <NavLink href="/goal">목표 바꾸기</NavLink>
          )
        }
      />
      <Countdown goal={goal} />
      <div className="dock">
        {auto ? (
          <Link href="/goal" className="text-button">
            목표 바꾸기
          </Link>
        ) : (
          <>
            <div className="openers-head">
              <p className="caption">3초 멈추고 열기</p>
              {/* 아이폰은 화면을 새로 열 때 아이콘 정보를 읽는다. 그래서 Link가 아니라 a */}
              <a href="/home/instagram" className="text-button inline">
                홈 화면에 두기
              </a>
            </div>
            <div className="openers">
              {APPS.map((app) => (
                <Link key={app} href={`/brake?app=${app}`} className="opener" aria-label={`3초 멈추고 ${APP_LABEL[app]} 열기`}>
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                    {HOME_APPS.find(({ name }) => name === APP_LABEL[app])?.icon}
                  </svg>
                  {APP_LABEL[app]}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
