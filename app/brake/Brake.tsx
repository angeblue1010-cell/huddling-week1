"use client";

import { useEffect, useState } from "react";
import { formatDuration, sleepStatus, type Goal } from "@/lib/sleep";
import { recordBrake, type BrakeApp } from "./actions";
import { Duration } from "@/lib/ui/Duration";
import { Mark } from "@/lib/ui/Mark";
import { Symbol } from "@/lib/ui/Symbol";

const PAUSE_SECONDS = 3;

const APP_LABEL: Record<BrakeApp, string> = { instagram: "인스타그램", youtube: "유튜브", other: "앱" };
const APP_SCHEME: Record<BrakeApp, string | null> = { instagram: "instagram://", youtube: "youtube://", other: null };

/** 단축어 자동화에서 열렸을 때는 '통과' 단축어를 거쳐 앱을 연다. 바로 앱을 열면 자동화가 다시 브레이크를 띄운다. */
function openTarget(app: BrakeApp, viaShortcut: boolean): string | null {
  if (viaShortcut) {
    return `shortcuts://run-shortcut?name=${encodeURIComponent("새벽 제동 통과")}&input=text&text=${app}`;
  }
  return APP_SCHEME[app];
}

type Phase = "choose" | "saving" | "held";

/** preview: 디자인 실험실에서 쓸 때. 기록을 저장하지 않고 앱도 열지 않는다. */
export function Brake({ goal, app, viaShortcut, preview }: { goal: Goal; app: BrakeApp; viaShortcut: boolean; preview?: boolean }) {
  const [left, setLeft] = useState(PAUSE_SECONDS);
  const [phase, setPhase] = useState<Phase>("choose");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      setLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const sleepLeft = sleepStatus(goal, now).sleepLeftMinutes;

  async function choose(choice: "hold" | "open") {
    setPhase("saving");
    if (!preview) await recordBrake(app, choice, sleepLeft);
    if (choice === "hold") {
      setPhase("held");
      return;
    }
    if (preview) {
      setPhase("choose");
      return;
    }
    const target = openTarget(app, viaShortcut);
    if (target) window.location.href = target;
    else history.back();
  }

  // 폰 내려놓기를 고른 뒤: 더 볼 것이 없는 전체 화면 한 문장만 남긴다. 오늘 밤 칸에 체크가 생긴 것처럼 보여 준다
  if (phase === "held") {
    return <BrakeResult minutes={sleepLeft} />;
  }

  const waiting = left > 0;
  const busy = waiting || phase === "saving";

  return (
    <>
      <div className="grow stack rise">
        {/* 심볼의 세 칸이 1초에 한 칸씩 켜진다 = 3초 멈춤 */}
        <Symbol size={40} lit={PAUSE_SECONDS - left} label={waiting ? `${left}초 남음` : "3초 지남"} />
        <p className="caption">{APP_LABEL[app]} 열기 전에, 잠깐</p>
        <p className="display">
          <Duration minutes={sleepLeft} />
        </p>
        <p className="caption">지금 자면 잘 수 있는 시간</p>
      </div>

      {/* 3초 동안은 둘 다 못 누른다. 핵심 버튼이 남은 초를 보여 주고, '그래도 열기'는 숨겨 둔다 */}
      <div className="actions">
        <button type="button" className="primary" onClick={() => choose("hold")} disabled={busy}>
          {waiting ? `${left}초만 기다려` : "폰 내려놓기"}
        </button>
        <button type="button" className="text-button" onClick={() => choose("open")} disabled={busy}>
          그래도 열기
        </button>
      </div>
    </>
  );
}

/** 결과 화면: 버튼·링크 없이 한 문장. 오늘 밤 칸에 체크가 생긴 모양을 같이 보여 준다 */
export function BrakeResult({ minutes }: { minutes: number }) {
  return (
    <div className="result" role="status">
      <Mark state="held" size="large" />
      <p className="title">잘 자.</p>
      <p className="caption">{formatDuration(minutes)} 지켰다</p>
    </div>
  );
}
