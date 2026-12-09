"use client";

import { useActionState } from "react";
import { start, type StartState } from "./actions";
import { SubmitButton } from "@/lib/ui/SubmitButton";

export function StartForm() {
  const [state, action] = useActionState<StartState>(start, {});
  return (
    <form action={action}>
      <SubmitButton pendingText="여는 중…">시작하기</SubmitButton>
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
