import Link from "next/link";
import { Dial } from "./Dial";
import { TopBar } from "./TopBar";

type Kind = "empty" | "error";

/** 빈 화면·오류 화면 공통 틀. 다른 화면과 같은 뼈대: 위 줄 → 큰 제목과 설명 → 가운데 꺼진 3초 버튼 → 맨 아래 할 일 하나 (docs/design.md 빈 화면·오류) */
export function StateScreen({
  kind,
  title,
  body,
  action,
  secondary,
  top,
}: {
  kind: Kind;
  title: React.ReactNode;
  body: React.ReactNode;
  action?: React.ReactNode;
  secondary?: { href: string; label: string };
  top?: React.ReactNode;
}) {
  return (
    <div className="page docked">
      {top ?? <TopBar />}
      <header className="intro rise" role={kind === "error" ? "alert" : undefined}>
        <h1 className="title">{title}</h1>
        <p className="body">{body}</p>
      </header>
      <div className="state rise">
        <OffButton kind={kind} />
      </div>
      {/* 할 일은 다른 화면과 같은 자리(맨 아래)에 둔다 */}
      {(action || secondary) && (
        <div className="dock">
          {action}
          {secondary &&
            (secondary.href.startsWith("/") ? (
              <Link href={secondary.href} className="text-button">
                {secondary.label}
              </Link>
            ) : (
              // 앱 주소(instagram:// 같은)는 화면 안 이동이 아니라 그대로 연다
              <a href={secondary.href} className="text-button">
                {secondary.label}
              </a>
            ))}
        </div>
      )}
    </div>
  );
}

/** 모양은 3초 버튼에서 가져온다: 아직 켜지지 않은 버튼. 가운데는 빈 화면이면 점(기록의 '없음' 표시와 같은 말), 오류면 느낌표. 색은 쓰지 않고, 누를 수 없는 그림이다 */
function OffButton({ kind }: { kind: Kind }) {
  return (
    <span className="brake-dial sm off" aria-hidden="true">
      <Dial mode="done" started={0} />
      <span className="brake-core">
        <svg width="40" height="40" viewBox="0 0 24 24">
          <path
            d={kind === "error" ? "M12 5v8.5M12 18.6v.1" : "M12 12v.1"}
            stroke="currentColor"
            strokeWidth={kind === "error" ? 2.8 : 5}
            strokeLinecap="round"
          />
        </svg>
      </span>
    </span>
  );
}
