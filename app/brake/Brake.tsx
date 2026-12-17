"use client";

import { useEffect, useState } from "react";
import { deadlineHHMM, deadlineName, deadlineReminder, formatDuration, formatKoreanTime, sleepStatus, type Goal } from "@/lib/sleep";
import { recordBrake, type BrakeApp } from "./actions";
import { Clock, Duration, KoreanTime } from "@/lib/ui/Duration";
import { Dial } from "@/lib/ui/Dial";
import { Check } from "@/lib/ui/Check";
import { APP_LABEL, openTarget } from "./target";

const PAUSE_SECONDS = 3;
const LIGHTS_OFF_MS = 5600; // 결과가 뜨고 2.6초 뒤부터 고리 세 칸이 1초씩 꺼진 다음 (globals.css와 같은 값)

type Phase = "choose" | "saving" | "held";

/** preview: 디자인 실험실에서 쓸 때. 기록을 저장하지 않고 앱도 열지 않는다. */
export function Brake({ goal, app, viaShortcut, preview }: { goal: Goal; app: BrakeApp; viaShortcut: boolean; preview?: boolean }) {
  const [left, setLeft] = useState(PAUSE_SECONDS);
  const [phase, setPhase] = useState<Phase>("choose");
  const [saveFailed, setSaveFailed] = useState(false);
  // 서버(UTC)와 브라우저의 시각대가 달라서, 숫자는 브라우저 시각을 안 뒤에 채운다 (그 전에는 같은 높이의 빈칸)
  const [now, setNow] = useState<Date | null>(null);
  // 고리 채우기와 초 세기를 같은 순간에 시작한다. 서버가 그린 화면에서 미리 차오르기 시작하면 글자와 고리가 어긋난다
  const [ticking, setTicking] = useState(false);

  useEffect(() => {
    setNow(new Date());
    let id: ReturnType<typeof setInterval> | undefined;
    const raf = requestAnimationFrame(() => {
      setTicking(true);
      id = setInterval(() => {
        setNow(new Date());
        setLeft((s) => Math.max(0, s - 1));
      }, 1000);
    });
    return () => {
      cancelAnimationFrame(raf);
      if (id) clearInterval(id);
    };
  }, []);

  const status = now ? sleepStatus(goal, now) : null;
  const sleepLeft = status?.sleepLeftMinutes ?? 0;
  // 마지노선을 넘겼으면 카운트다운과 같은 말: 숫자는 흐리게, '밖에 못 자요.'
  const over = (status?.msToDeadline ?? 0) < 0;
  // 낮에 앱을 열었을 때: '지금 자면 16시간' 대신 오늘 밤 마지노선을 보여 준다
  const day = status?.day ?? false;
  const deadline = formatKoreanTime(deadlineHHMM(goal));

  async function choose(choice: "hold" | "open") {
    if (phase !== "choose") return;
    setPhase("saving");
    // 저장이 안 돼도 사람을 붙잡지 않는다: 내려놓기는 결과 화면으로, 열기는 그대로 앱으로
    let saved = true;
    if (!preview) {
      try {
        saved = (await recordBrake(app, choice, sleepLeft)).ok;
      } catch {
        saved = false;
      }
    }
    if (choice === "hold") {
      setSaveFailed(!saved);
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

  // 폰 내려놓기를 고른 뒤: 더 볼 것이 없는 전체 화면 한 문장만 남긴다
  if (phase === "held") {
    const note = saveFailed ? "이번 밤은 기록에 못 남겼어요." : undefined;
    return day ? <BrakeResult reminder={deadlineReminder(goal)} note={note} /> : <BrakeResult minutes={sleepLeft} note={note} />;
  }

  const waiting = left > 0;
  const saving = phase === "saving";
  // 칸마다 1초 동안 차오른다: 0초에 첫 칸, 1초에 둘째 칸, 2초에 셋째 칸이 차오르기 시작해 3초에 다 찬다
  const started = ticking ? Math.min(PAUSE_SECONDS, PAUSE_SECONDS - left + 1) : 0;

  return (
    <div className="brake">
      <div className="brake-top rise">
        <p className="pill">{APP_LABEL[app]} 열기 전에</p>
        <div className="hero-num center">
          <p className="eyebrow">{status ? (day ? deadlineName(goal) : "지금 자면") : "\u00a0"}</p>
          <p className={over ? "display dim" : "display"}>
            {status ? day ? <KoreanTime text={deadline} /> : <Duration minutes={sleepLeft} /> : "\u00a0"}
          </p>
          <p className="lead">
            {status ? (day ? `이때 누우면 ${formatDuration(goal.minSleepMinutes)} 자요.` : over ? "밖에 못 자요." : "잘 수 있어요.") : "\u00a0"}
          </p>
        </div>
      </div>

      {/* 3초 고리가 곧 버튼 테두리다. 세 칸이 다 차면 가운데가 민트로 켜지고, 그때부터 누를 수 있다 */}
      <button
        type="button"
        className={waiting ? "brake-button" : "brake-button ready"}
        onClick={() => choose("hold")}
        disabled={waiting}
        aria-busy={saving || undefined}
      >
        <span className="brake-dial">
          <Dial started={started} />
          <span className="brake-core">
            <Check size={52} weight={2.4} />
          </span>
        </span>
        <span key={waiting ? "wait" : "go"} className={waiting ? "brake-label" : "brake-label swap up"}>
          {waiting ? `${left}초만 기다려요` : "폰 내려놓기"}
        </span>
      </button>

      {/* 숨기지 않지만 작게. 3초 동안은 보이지 않는다 */}
      <button type="button" className="text-button" onClick={() => choose("open")} disabled={waiting || saving}>
        그래도 열기
      </button>
    </div>
  );
}

/**
 * 결과 화면: 버튼·링크 없이 한 문장. 방금 누른 버튼이 켜진 채로 나타났다가,
 * 고리가 1초에 한 칸씩 꺼지고 화면도 검게 꺼진다 (globals.css '불 끄기'). 저장이 안 됐으면 그 사실만 작게.
 * minutes: 밤에 내려놓았을 때 지킨 잠 / reminder: 낮에 내려놓았을 때 오늘 밤 마지노선 한 문장
 */
export function BrakeResult({ minutes, reminder = "", note }: { minutes?: number; reminder?: string; note?: string }) {
  const day = minutes === undefined;

  // 화면이 꺼질 때 브라우저의 위아래 띠도 같이 어두워지게 한다. 낮이거나 움직임 줄이기면 켜진 채로 둔다
  useEffect(() => {
    if (day || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
    const before = metas.map((m) => m.content);
    const id = window.setTimeout(() => {
      document.documentElement.classList.add("lights-off");
      metas.forEach((m) => (m.content = "#000000"));
    }, LIGHTS_OFF_MS);
    return () => {
      window.clearTimeout(id);
      document.documentElement.classList.remove("lights-off");
      metas.forEach((m, i) => (m.content = before[i]));
    };
  }, [day]);

  return (
    <div className={day ? "result" : "result night"} role="status">
      <span className="brake-dial lit">
        <Dial mode="done" />
        <span className="brake-core">
          <Check size={52} weight={2.4} />
        </span>
      </span>
      <p className="title">{day ? "잘했어요." : "잘 자요."}</p>
      <p className="lead">{day ? <Clock text={reminder} /> : `${formatDuration(minutes)} 지켰어요.`}</p>
      {note && <p className="caption">{note}</p>}
    </div>
  );
}
