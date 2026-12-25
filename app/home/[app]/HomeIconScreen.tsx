import Link from "next/link";
import { APP_LABEL } from "@/app/brake/target";
import { AndroidScreen } from "@/app/setup/AndroidScreen";
import { Step } from "@/app/setup/Step";
import { ICON_APPS, ICON_NAME, homeHref, openHref, type IconApp } from "@/lib/homeIcon";
import type { Place } from "@/lib/place";
import type { Goal } from "@/lib/sleep";
import { NavLink, TopBar } from "@/lib/ui/TopBar";
import { StandaloneJump } from "./StandaloneJump";

/** 홈 화면 아이콘 안내 화면 전체. 실제 화면과 실험실이 같이 쓴다. 굵은 글자는 아이폰에 보이는 이름 그대로다 */
export function HomeIconScreen({ app, goal, place }: { app: IconApp; goal: Goal; place: Place }) {
  if (place === "android") return <AndroidScreen title="홈 화면에 두기" />;
  const name = ICON_NAME[app];
  const lead: Record<Exclude<Place, "android">, string> = {
    iphone: `${name} 대신 이 아이콘을 누르면 3초 먼저 멈춰요.`,
    "in-app": "여기서는 둘 수 없어요. 메뉴에서 사파리로 열어 주세요.",
    other: "아이폰에서만 둘 수 있어요. 아이폰 사파리로 자랏을 열어 주세요.",
  };
  return (
    <div className="page setup">
      <StandaloneJump href={openHref(app, goal)} />
      <TopBar
        left={
          <NavLink href="/countdown" icon="back">
            오늘 밤
          </NavLink>
        }
      />
      <header className="intro rise">
        <h1 className="title">홈 화면에 두기</h1>
        <p className="body">{lead[place]}</p>
      </header>
      <section className="stack rise">
        {/* 아이폰은 화면을 열 때 아이콘 정보를 읽는다: 앱을 바꾸면 화면을 새로 연다 (Link를 쓰지 않는다) */}
        <nav className="segment" aria-label="어느 앱 자리에 둘까요">
          {ICON_APPS.map((key) => (
            <a key={key} href={homeHref(key, goal)} aria-current={key === app ? "page" : undefined}>
              {APP_LABEL[key]}
            </a>
          ))}
        </nav>
        <ol className="card steps">
          <Step n={1} name="아이콘 추가하기">
            사파리의 <b>공유</b>에서 <b>홈 화면에 추가</b>, <b>추가</b>를 눌러요. <b>공유</b>가 안 보이면 주소창 옆{" "}
            <span className="keep">
              <b>···</b>를
            </span>{" "}
            먼저 눌러요.
            <span className="icon-look">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/icons/${app}-180.png`} width={52} height={52} alt="" />
              <span>이 그림이 보이면 맞아요.</span>
            </span>
          </Step>
          <Step n={2} name={`진짜 ${name}와 자리 바꾸기`}>
            {name}를 길게 눌러 <b>앱 제거</b>, <b>홈 화면에서 제거</b>를 눌러요. 앱은 지워지지 않아요. 그 자리에 새 아이콘을 옮겨요.
          </Step>
        </ol>
        <p className="caption">아이콘으로 연 밤은 아직 기록에 안 남아요. 목표를 바꾸면 아이콘도 다시 추가해 주세요.</p>
      </section>
      <Link href="/setup" className="text-button rise">
        단축어로 저절로 뜨게 하기
      </Link>
    </div>
  );
}
