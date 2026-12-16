import { Check } from "./Check";

export type NightState = "held" | "opened" | "none";

const LABEL: Record<NightState, string> = { held: "폰 내려놓은 밤", opened: "그래도 연 밤", none: "기록 없는 밤" };

/** 있음·없음 표시: 지킨 밤만 채운 원 + 체크, 연 밤은 빈 원, 기록 없음은 점 (docs/design.md 8번) */
export function Mark({ state, size }: { state: NightState; size?: "small" | "large" }) {
  return (
    <span className={`mark ${state}${size ? ` ${size}` : ""}`} role="img" aria-label={LABEL[state]}>
      {state === "held" && <Check size={11} weight={3.2} />}
    </span>
  );
}
