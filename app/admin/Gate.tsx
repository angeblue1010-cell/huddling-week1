"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/lib/ui/SubmitButton";
import { TopBar } from "@/lib/ui/TopBar";
import { login, setPassword, type GateState } from "./actions";

/** 관리자 화면 앞의 잠금. code가 있으면(받은 링크로 열었으면) 비밀번호를 처음 정하고, 없으면 묻는다 */
export function Gate({ code }: { code?: string }) {
  const [state, action] = useActionState<GateState, FormData>(code ? setPassword : login, {});
  return (
    <form action={action} className="page docked">
      <TopBar />
      <header className="intro rise">
        <h1 className="title">{code ? "비밀번호를 정해 주세요." : "자랏 관리자"}</h1>
        <p className="body">{code ? "8자 이상이면 돼요. 다음부터 이 비밀번호로 들어와요." : "비밀번호를 넣으면 숫자를 볼 수 있어요."}</p>
      </header>
      <div className="stack rise">
        {/* 폰의 비밀번호 저장이 무엇의 비밀번호인지 알아보게 */}
        <input type="text" name="username" autoComplete="username" value="자랏 관리자" readOnly hidden />
        {code && <input type="hidden" name="code" value={code} />}
        <input className="field" type="password" name="password" required minLength={code ? 8 : undefined} autoComplete={code ? "new-password" : "current-password"} placeholder="비밀번호" aria-label="비밀번호" />
        {code && <input className="field" type="password" name="again" required autoComplete="new-password" placeholder="한 번 더" aria-label="비밀번호 한 번 더" />}
      </div>
      <div className="dock">
        <SubmitButton pendingText="확인하는 중…">{code ? "이대로 정하기" : "들어가기"}</SubmitButton>
        {state.error && (
          <p className="error" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
