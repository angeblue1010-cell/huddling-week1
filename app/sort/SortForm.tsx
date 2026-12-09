"use client";

import { useActionState } from "react";
import { sortWorry, type SortState } from "./actions";
import { SubmitButton } from "@/lib/ui/SubmitButton";

export function SortForm({ id }: { id: string }) {
  const [state, action] = useActionState<SortState, FormData>(sortWorry, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input name="note" maxLength={300} placeholder="낮에 다시 보니 어때요? (비워도 돼요)" aria-label="정리 메모" />
      <SubmitButton pendingText="정리하는 중…">정리했어요</SubmitButton>
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
