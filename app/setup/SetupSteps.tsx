"use client";

import { useState } from "react";
import { APP_LABEL, SHORTCUT_NAME } from "@/app/brake/target";

const APPS = ["instagram", "youtube"] as const;
// 앱 이름은 아이폰 단축어 앱에 보이는 대로. 뒤는 붙는 조사
const APP_NAME = { instagram: ["Instagram", "을"], youtube: ["YouTube", "를"] } as const;

/**
 * canGet: 단축어 파일을 받을 수 있는 곳인지 (아이폰 사파리 · 크롬). 아니면 받기 버튼을 두지 않는다
 * 3초 화면을 켜는 순서: 완성된 단축어를 받고, 자동화에서 앱과 그 단축어를 고른다.
 * 굵은 글자는 단축어 앱에 보이는 이름 그대로다. 단축어 안의 동작은 docs/shortcuts.md
 */
export function SetupSteps({ canGet }: { canGet: boolean }) {
  const [app, setApp] = useState<(typeof APPS)[number]>("instagram");
  const shortcut = SHORTCUT_NAME[app];
  const [name, josa] = APP_NAME[app];

  return (
    <section className="stack rise">
      <div className="segment" role="group" aria-label="어느 앱에 켤까요">
        {APPS.map((key) => (
          <button key={key} type="button" aria-pressed={key === app} onClick={() => setApp(key)}>
            {APP_LABEL[key]}
          </button>
        ))}
      </div>
      <ol className="card steps">
        <Step n={1} name="단축어 받기">
          받은 파일은 파일 앱의 <b>최근 항목</b>에 있어요. 열어서 <b>단축어 추가</b>를 눌러요.
          {canGet && (
            <a href={`/shortcuts/${shortcut}.shortcut`} download className="copy">
              <span className="copy-value">{shortcut}</span>
              <span className="copy-act">받기</span>
            </a>
          )}
        </Step>
        <Step n={2} name="앱 고르기">
          단축어 앱 <b>자동화</b>에서 <b>새로운 자동화</b>, <b>앱</b>을 차례로 누르고 <b>{name}</b>
          {josa} 골라요.
        </Step>
        <Step n={3} name="바로 켜지게 하기">
          <b>열릴 때</b>와 <b>즉시 실행</b>을 고르고 <b>다음</b>을 눌러요.
        </Step>
        <Step n={4} name="받은 단축어 고르기">
          <b>{shortcut}</b>
          {josa} 누르면 끝이에요. 처음에 물어보면 <b>항상 허용</b>을 골라요.
        </Step>
      </ol>
    </section>
  );
}

function Step({ n, name, children }: { n: number; name: string; children: React.ReactNode }) {
  return (
    <li className="step">
      <span className="step-n" aria-hidden="true">
        {n}
      </span>
      <div className="step-main">
        <p className="step-name">{name}</p>
        <div className="step-text">{children}</div>
      </div>
    </li>
  );
}
