"use client";

import { useEffect, useState } from "react";
import { formatDuration, sleepStatus, type Goal } from "@/lib/sleep";
import { recordBrake, type BrakeApp } from "./actions";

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

export function Brake({ goal, app, viaShortcut }: { goal: Goal; app: BrakeApp; viaShortcut: boolean }) {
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
    await recordBrake(app, choice, sleepLeft);
    if (choice === "hold") {
      setPhase("held");
      return;
    }
    const target = openTarget(app, viaShortcut);
    if (target) window.location.href = target;
    else history.back();
  }

  // 폰 내려놓기를 고른 뒤: 더 볼 것이 없는 화면 하나만 남긴다
  if (phase === "held") {
    return (
      <div className="brake held">
        <p className="huge">잘 자요.</p>
        <p className="muted">지금 누우면 {formatDuration(sleepLeft)} 잘 수 있어요.</p>
      </div>
    );
  }

  return (
    <div className="brake">
      <p className="muted">{APP_LABEL[app]}을 열기 전에, 잠깐</p>
      <p className="huge">{formatDuration(sleepLeft)}</p>
      <p className="muted">지금 자면 잘 수 있는 시간이에요.</p>

      {left > 0 ? (
        <p className="pause-count" aria-live="assertive">
          {left}
        </p>
      ) : (
        <div className="choices">
          <button type="button" onClick={() => choose("hold")} disabled={phase === "saving"}>
            폰 내려놓기
          </button>
          <button type="button" className="ghost" onClick={() => choose("open")} disabled={phase === "saving"}>
            그래도 열기
          </button>
        </div>
      )}
    </div>
  );
}
