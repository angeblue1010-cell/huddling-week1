import Link from "next/link";
import { ringSegments } from "./ring";
import { TopBar } from "./TopBar";

type Kind = "empty" | "error";

const SEGMENTS = ringSegments(50, 50, 40, 24);

/** 빈 화면·오류 화면 공통 틀: 위 줄, 모양 하나, 제목 한 줄, 설명 한 줄, 할 일 하나 (docs/design.md 빈 화면·오류) */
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
    <div className="page">
      {top ?? <TopBar />}
      <div className="state rise" role={kind === "error" ? "alert" : undefined}>
        <StateIcon kind={kind} />
        <div className="intro">
          <h1 className="heading">{title}</h1>
          <p className="body">{body}</p>
        </div>
        {(action || secondary) && (
          <div className="actions">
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
    </div>
  );
}

/** 모양은 3초 고리에서 가져온다: 빈 화면은 꺼진 세 칸, 오류는 꺼진 세 칸 안에 느낌표. 색은 쓰지 않는다 */
function StateIcon({ kind }: { kind: Kind }) {
  return (
    <svg className="state-icon" width="64" height="64" viewBox="0 0 100 100" aria-hidden="true">
      {SEGMENTS.map((d) => (
        <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      ))}
      {kind === "error" && (
        <>
          <path d="M50 34v19" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <circle cx="50" cy="65" r="3.6" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
