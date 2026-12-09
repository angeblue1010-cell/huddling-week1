"use client";

import { useActionState } from "react";
import { letGo, type LetGoState } from "./actions";
import { SubmitButton } from "@/lib/ui/SubmitButton";

export function LetGoForm() {
  const [state, action] = useActionState<LetGoState, FormData>(letGo, {});
  return (
    <form action={action}>
      <label htmlFor="content" className="muted">
        지금 머릿속을 맴도는 걸 그대로 적어요. 정리하지 않아도 돼요.
      </label>
      <textarea
        id="content"
        name="content"
        maxLength={500}
        autoFocus
        required
        defaultValue={state.content}
        placeholder="내일 발표 망하면 어떡하지…"
      />
      <SubmitButton pendingText="내려놓는 중…">내려놓기</SubmitButton>
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
