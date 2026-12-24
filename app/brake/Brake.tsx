"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deadlineHHMM, deadlineName, deadlineReminder, formatDuration, formatKoreanTime, sleepStatus, type Goal } from "@/lib/sleep";
import { recordBrake, type BrakeApp, type BrakeChoice } from "./actions";
import { Clock, Duration, KoreanTime } from "@/lib/ui/Duration";
import { Dial } from "@/lib/ui/Dial";
import { Check } from "@/lib/ui/Check";
import { land, takeOff, type Flight } from "@/lib/ui/motion";
import { APP_LABEL, isIPhone, openTarget, type Via } from "./target";
import { useStaleReturn } from "./useStaleReturn";

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

const PAUSE_SECONDS = 3;
const LIGHTS_OFF_MS = 5600; // 결과가 뜨고 2.6초 뒤부터 고리 세 칸이 1초씩 꺼진 다음 (globals.css와 같은 값)

const SAVE_WAIT_MS = 600; // '그래도 열기'가 기록을 기다리는 시간. 넘으면 저장은 뒤에서 이어지고 앱부터 연다
const OPENING_MS = 2000; // 앱으로 넘어갈 시간. 그래도 이 화면이면(앱이 없거나 막혔으면) 다시 고를 수 있게 한다

/** 내려놓은 순간의 값. 결과 화면을 켜 둔 채 시간이 흘러도 "7시간 49분 지켰어요."가 줄어들지 않는다 */
type Held = { minutes: number; day: boolean; from?: Flight };

/**
 * preview: 기록을 저장하지 않고 앱도 열지 않는다 (디자인 실험실, '3초 화면 먼저 보기').
 * exit: 먼저 보기가 끝나면 돌아갈 주소. 진짜로 내려놓은 화면에는 아무 링크도 두지 않는다
 * icon: 홈 화면 아이콘으로 연 창(app/open). 로그인이 없어 기록하지 않고, 앱은 그대로 연다
 * sample · onChoose: 튜토리얼(app/try). 지금 시각 대신 예시 밤 시각을 쓰고, 고른 뒤는 튜토리얼이 이어받는다
 */
export function Brake({
  goal,
  app,
  via,
  preview,
  exit,
  icon,
  sample,
  onChoose,
}: {
  goal: Goal;
  app: BrakeApp;
  via: Via;
  preview?: boolean;
  exit?: string;
  icon?: boolean;
  sample?: Date;
  onChoose?: (choice: BrakeChoice, from?: Flight) => void;
}) {
  const router = useRouter();
  const [left, setLeft] = useState(PAUSE_SECONDS);
  const [opening, setOpening] = useState(false);
  const [held, setHeld] = useState<Held | null>(null);
  const [handed, setHanded] = useState(false); // 튜토리얼이 이어받았다
  const dial = useRef<HTMLSpanElement>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const openLogged = useRef(false);
  // 서버(UTC)와 브라우저의 시각대가 달라서, 숫자는 브라우저 시각을 안 뒤에 채운다 (그 전에는 같은 높이의 빈칸)
  const [now, setNow] = useState<Date | null>(sample ?? null);
  // 고리 채우기와 초 세기를 같은 순간에 시작한다. 서버가 그린 화면에서 미리 차오르기 시작하면 글자와 고리가 어긋난다
  const [ticking, setTicking] = useState(false);

  useEffect(() => {
    if (!sample) setNow(new Date());
    let id: ReturnType<typeof setInterval> | undefined;
    const raf = requestAnimationFrame(() => {
      setTicking(true);
      id = setInterval(() => {
        if (!sample) setNow(new Date());
        setLeft((s) => Math.max(0, s - 1));
      }, 1000);
    });
    return () => {
      cancelAnimationFrame(raf);
      if (id) clearInterval(id);
    };
  }, [sample]);

  const status = now ? sleepStatus(goal, now) : null;
  const sleepLeft = status?.sleepLeftMinutes ?? 0;
  // 마지노선을 넘겼으면 카운트다운과 같은 말: 숫자는 흐리게, '밖에 못 자요.'
  const over = (status?.msToDeadline ?? 0) < 0;
  // 낮에 앱을 열었을 때: '지금 자면 16시간' 대신 오늘 밤 마지노선을 보여 준다
  const day = status?.day ?? false;
  const deadline = formatKoreanTime(deadlineHHMM(goal));

  // 한참 뒤에 이 탭으로 돌아오면 지나간 3초 화면 대신 지금 볼 화면으로 보낸다
  useStaleReturn(goal, !preview && !icon);

  const waiting = left > 0;
  // 고른 뒤: 이 화면의 글자는 물러나고, 누른 버튼만 결과 화면의 자리로 옮겨 간다
  const gone = handed || held !== null;

  /** 기록을 남긴다. 한 번 안 되면 잠깐 뒤에 한 번 더 해 본다 */
  async function save(choice: BrakeChoice): Promise<boolean> {
    if (preview || icon) return true;
    for (const wait of [0, 1500]) {
      if (wait) await pause(wait);
      try {
        if ((await recordBrake(app, choice, sleepLeft)).ok) return true;
      } catch {
        /* 인터넷이 끊겼을 때 등: 한 번 더 */
      }
    }
    return false;
  }

  function handOver(choice: BrakeChoice, from?: Flight) {
    setHanded(true);
    onChoose?.(choice, from);
  }

  // 누르는 순간 바로 결과를 보여 준다. 저장은 뒤에서 하고, 끝내 안 됐을 때만 결과 화면에 작게 알린다
  // 3초가 덜 찼을 때는 버튼이 얕게 눌리기만 한다 (aria-disabled)
  function hold() {
    if (waiting || opening || gone) return;
    const from = dial.current ? takeOff(dial.current) : undefined;
    if (onChoose) return handOver("hold", from);
    setHeld({ minutes: sleepLeft, day, from });
    void save("hold").then((ok) => setSaveFailed(!ok));
  }

  // 저장이 느려도 사람을 붙잡지 않는다: 잠깐만 기다렸다가 앱을 연다
  async function open() {
    if (waiting || opening || gone) return;
    if (onChoose) return handOver("open", dial.current ? takeOff(dial.current) : undefined);
    if (preview) {
      if (exit) router.push(exit);
      return;
    }
    setOpening(true);
    // 앱이 안 열려 다시 눌러도 한 번으로 센다
    if (!openLogged.current) {
      openLogged.current = true;
      await Promise.race([save("open"), pause(SAVE_WAIT_MS)]);
    }
    const target = openTarget(app, via, isIPhone(navigator.userAgent));
    if (target) window.location.href = target;
    else history.back();
    window.setTimeout(() => setOpening(false), OPENING_MS);
  }

  // 칸마다 1초 동안 차오른다: 0초에 첫 칸, 1초에 둘째 칸, 2초에 셋째 칸이 차오르기 시작해 3초에 다 찬다
  const started = ticking ? Math.min(PAUSE_SECONDS, PAUSE_SECONDS - left + 1) : 0;

  return (
    <>
      <div className={gone ? "brake leaving" : "brake"} inert={gone}>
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
          onClick={hold}
          aria-disabled={waiting || undefined}
        >
          <span className="brake-dial" ref={dial}>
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
        <button type="button" className="text-button" onClick={open} disabled={waiting} aria-busy={opening || undefined}>
          {opening ? "여는 중…" : "그래도 열기"}
        </button>
      </div>
      {/* 폰 내려놓기를 고른 뒤: 더 볼 것이 없는 전체 화면 한 문장만 남긴다 */}
      {held && (
        <BrakeResult
          {...(held.day ? { reminder: deadlineReminder(goal) } : { minutes: held.minutes })}
          note={saveFailed ? "이번 밤은 기록에 못 남겼어요." : undefined}
          exit={exit}
          from={held.from}
        />
      )}
    </>
  );
}

/** 3초 버튼을 누른 자리(from)에서 이 자리로 옮겨 온다. 튜토리얼의 끝 화면도 같이 쓴다 */
export function useLanding(from?: Flight) {
  const dial = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (from && dial.current) land(dial.current, from);
  }, [from]);
  return dial;
}

/**
 * 결과 화면: 버튼·링크 없이 한 문장. 방금 누른 버튼이 켜진 채로 나타났다가,
 * 고리가 1초에 한 칸씩 꺼지고 화면도 검게 꺼진다 (globals.css '불 끄기'). 저장이 안 됐으면 그 사실만 작게.
 * exit: 먼저 보기에서만. 돌아갈 길을 하나 둔다
 * minutes: 밤에 내려놓았을 때 지킨 잠 / reminder: 낮에 내려놓았을 때 오늘 밤 마지노선 한 문장
 * from: 방금 누른 버튼이 있던 자리. 버튼이 거기서 이 화면의 자리로 옮겨 온다 (없으면 제자리에서 나타난다)
 */
export function BrakeResult({ minutes, reminder = "", note, exit, from }: { minutes?: number; reminder?: string; note?: string; exit?: string; from?: Flight }) {
  const day = minutes === undefined;
  const dial = useLanding(from);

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
    <div className={`result${day ? "" : " night"}${from ? " flown" : ""}`} role="status">
      <span className="brake-dial lit" ref={dial}>
        <Dial mode="done" />
        <span className="brake-core">
          <Check size={52} weight={2.4} />
        </span>
      </span>
      <p className="title">{day ? "잘했어요." : "잘 자요."}</p>
      <p className="lead">{day ? <Clock text={reminder} /> : `${formatDuration(minutes)} 지켰어요.`}</p>
      {note && <p className="caption">{note}</p>}
      {exit && (
        <Link href={exit} className="text-button result-exit">
          돌아가기
        </Link>
      )}
    </div>
  );
}
