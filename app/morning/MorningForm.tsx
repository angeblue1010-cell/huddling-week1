"use client";

import { useActionState } from "react";
import { saveSleptAt, type MorningState } from "./actions";
import { SubmitButton } from "@/lib/ui/SubmitButton";

export function MorningForm({ id, createdAt }: { id: string; createdAt: string }) {
  const [state, action] = useActionState<MorningState, FormData>(saveSleptAt, {});

  if (state.minutes !== undefined) {
    const success = state.minutes <= 15;
    return (
      <div className="card">
        <p>
          내려놓은 뒤 <strong>{state.minutes}분</strong> 만에 잠들었어요.
        </p>
        {success && <p className="muted">15분 안에 잠들었어요. 성공 1회로 셌어요.</p>}
      </div>
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="created_at" value={createdAt} />
      <label htmlFor="slept" className="muted">
        몇 시쯤 잠든 것 같아요? 대략이어도 괜찮아요.
      </label>
      <input id="slept" name="slept" type="time" required />
      <SubmitButton pendingText="저장하는 중…">적었어요</SubmitButton>
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
