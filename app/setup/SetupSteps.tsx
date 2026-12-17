"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { PASS_SHORTCUT } from "@/app/brake/target";

const PASS_FILE = "saebyeok-pass.txt"; // '방금 통과했다'는 표시를 남기는 파일. 두 단축어가 같은 이름을 쓴다
const BRAKE_URL = "https://saebyeok-brake.vercel.app/brake";

// 앱 이름은 아이폰 홈 화면과 단축어 앱에 보이는 대로 (Instagram · YouTube)
const APPS = [
  { key: "instagram", tab: "인스타그램", name: "Instagram을" },
  { key: "youtube", tab: "유튜브", name: "YouTube를" },
] as const;

/**
 * 단축어 두 개를 만드는 순서. 굵은 글자는 단축어 앱에 보이는 이름 그대로다.
 * 왜 두 개인지와 전체 흐름은 docs/shortcuts.md
 */
export function SetupSteps() {
  const [appKey, setAppKey] = useState<(typeof APPS)[number]["key"]>("instagram");
  const app = APPS.find((a) => a.key === appKey) ?? APPS[0];

  return (
    <>
      <section className="stack rise">
        <div className="setup-head">
          <h2 className="heading">통과 단축어 만들기</h2>
          <p className="caption">‘그래도 열기’를 누르면 이 단축어가 앱을 열어 줘요.</p>
        </div>
        <ol className="card steps">
          <Step n={1} name="새로운 단축어" copy={PASS_SHORTCUT}>
            보관함에서 만들고 이름을 이렇게 바꿔요.
          </Step>
          <Step n={2} name="날짜 포맷 지정">
            <b>현재 날짜</b>를 <b>ISO 8601</b>로 하고, <b>ISO 8601 시간 포함</b>을 켜요.
          </Step>
          <Step n={3} name="파일 저장" copy={PASS_FILE}>
            <b>어디에 저장할지 묻기</b>는 끄고 <b>덮어쓰기</b>는 켜요. 하위 경로는 이렇게 적어요.
          </Step>
          <Step n={4} name="조건문">
            <b>단축어 입력</b>이 <b>instagram</b>이면 Instagram 열기, <b>그렇지 않은 경우</b> YouTube 열기.
          </Step>
          <Step n={5} name="한 번 실행해 보기">
            허용할지 물으면 허용해요. 유튜브가 열리면 잘 된 거예요.
          </Step>
        </ol>
      </section>

      <section className="stack rise">
        <div className="setup-head">
          <h2 className="heading">자동화 만들기</h2>
          <p className="caption">앱을 열 때마다 3초 화면이 먼저 떠요. 앱마다 하나씩 만들어요.</p>
        </div>
        <div className="segment" role="group" aria-label="어느 앱에 켤까요">
          {APPS.map((a) => (
            <button key={a.key} type="button" aria-pressed={a.key === appKey} onClick={() => setAppKey(a.key)}>
              {a.tab}
            </button>
          ))}
        </div>
        <ol className="card steps">
          <Step n={1} name="새로운 자동화">
            <b>앱</b>에서 {app.name} 고르고, <b>열릴 때</b>와 <b>즉시 실행</b>을 켜요.
          </Step>
          <Step n={2} name="폴더에서 파일 가져오기" copy={PASS_FILE}>
            <b>오류(찾지 못한 경우)</b>는 끄고, 경로는 이렇게 적어요.
          </Step>
          <Step n={3} name="날짜 사이의 시간 가져오기">
            가져온 <b>파일</b>부터 <b>현재 날짜</b>까지, 단위는 <b>초</b>로 해요.
          </Step>
          <Step n={4} name="조건문" copy={`${BRAKE_URL}?app=${app.key}&via=shortcut`}>
            <b>60</b>보다 작으면 비워 둬요. <b>그렇지 않은 경우</b>에 <b>URL 열기</b>를 넣고 이 주소를 적어요.
          </Step>
        </ol>
      </section>
    </>
  );
}

function Step({ n, name, copy, children }: { n: number; name: string; copy?: string; children: React.ReactNode }) {
  return (
    <li className="step">
      <span className="step-n" aria-hidden="true">
        {n}
      </span>
      <div className="step-main">
        <p className="step-name">{name}</p>
        <p className="step-text">{children}</p>
        {copy && <CopyField value={copy} />}
      </div>
    </li>
  );
}

/** 그대로 옮겨 적어야 하는 값. 줄 전체를 누르면 복사된다 */
function CopyField({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const text = useRef<HTMLSpanElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(false), 1800);
    } catch {
      // 복사가 막힌 브라우저: 글자를 골라 두어 직접 복사할 수 있게 한다
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
    }
  }

  return (
    <button type="button" className="copy" onClick={copy} aria-label={`${value} 복사`}>
      <span ref={text} className="copy-value">
        {/* 주소는 뜻이 나뉘는 곳에서만 줄을 바꾼다: 사이트 / 어느 앱 / 단축어에서 왔다는 표시 */}
        {value
          .replace("https://", "")
          .split(/(?=\/|&|\?|\.vercel)/)
          .map((part, i) => (
            <Fragment key={i}>
              {i > 0 && <wbr />}
              {part}
            </Fragment>
          ))}
      </span>
      <span key={done ? "done" : "copy"} className={done ? "copy-act swap up" : "copy-act"} aria-live="polite">
        {done ? "복사됨" : "복사"}
      </span>
    </button>
  );
}
