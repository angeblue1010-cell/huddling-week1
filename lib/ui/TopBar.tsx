import Link from "next/link";
import { Logo } from "./Logo";

/** 화면 맨 위의 로고. 누르면 랜딩으로 */
export function Wordmark({ href = "/" }: { href?: string | null }) {
  return href ? (
    <Link href={href} className="wordmark">
      <Logo />
    </Link>
  ) : (
    <span className="wordmark">
      <Logo />
    </span>
  );
}

/** 화면 맨 위 한 줄: 왼쪽은 로고(또는 뒤로), 오른쪽은 다음에 갈 곳 하나 */
export function TopBar({ left, right }: { left?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <header className="topbar">
      <div>{left ?? <Wordmark />}</div>
      <div>{right}</div>
    </header>
  );
}

/** 위 줄의 글자 링크. icon: back(왼쪽 화살표) · next(오른쪽 화살표) · none */
export function NavLink({ href, children, icon = "next" }: { href: string; children: React.ReactNode; icon?: "back" | "next" | "none" }) {
  return (
    <Link href={href} className={`nav-link ${icon}`}>
      {icon === "back" && <Chevron d="M15 5l-7 7 7 7" />}
      {children}
      {icon === "next" && <Chevron d="M9 5l7 7-7 7" />}
    </Link>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
