import Link from "next/link";

type Kind = "empty" | "error";

/** 빈 화면·오류 화면 공통 틀: 모양 하나, 제목 한 줄, 설명 한 줄, 할 일 하나 (docs/design.md 빈 화면·오류) */
export function StateScreen({
  kind,
  title,
  body,
  action,
  secondary,
}: {
  kind: Kind;
  title: React.ReactNode;
  body: React.ReactNode;
  action?: React.ReactNode;
  secondary?: { href: string; label: string };
}) {
  return (
    <div className="state rise" role={kind === "error" ? "alert" : undefined}>
      <StateIcon kind={kind} />
      <div className="intro">
        <h1 className="heading">{title}</h1>
        <p className="body">{body}</p>
      </div>
      {(action || secondary) && (
        <div className="actions">
          {action}
          {secondary && (
            <Link href={secondary.href} className="text-button">
              {secondary.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

/** 빈 화면은 점선 원(아직 아무것도 없는 밤), 오류는 원 안에 짧은 선 하나. 색은 쓰지 않는다 */
function StateIcon({ kind }: { kind: Kind }) {
  return (
    <svg className="state-icon" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
      {kind === "empty" ? (
        <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M24 14v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="32.5" r="1.4" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
