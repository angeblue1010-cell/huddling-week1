import Link from "next/link";
import { APP_LABEL } from "@/app/brake/target";
import { HOME_APPS } from "@/app/landing/homeApps";

const APPS = ["instagram", "youtube"] as const;

/** 자랏에서 3초 멈추고 앱을 여는 버튼 둘 (decisions.md D24). 카운트다운과 안드로이드 안내가 같이 쓴다 */
export function Openers() {
  return (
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
  );
}
