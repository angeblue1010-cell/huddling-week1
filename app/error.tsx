"use client"; // 오류 화면은 클라이언트 컴포넌트여야 한다

import { useEffect } from "react";
import { StateScreen } from "@/lib/ui/StateScreen";

/** 예상하지 못한 오류: 무엇을 하면 되는지만 말한다. 원인·코드는 보여 주지 않는다 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StateScreen
      kind="error"
      title="잠깐, 뭔가 꼬였어요."
      body="한 번 더 해 보고, 그래도 안 되면 창을 닫았다가 다시 열어 주세요."
      action={
        <button type="button" className="primary" onClick={() => retry()}>
          다시 해 보기
        </button>
      }
      secondary={{ href: "/", label: "처음으로" }}
    />
  );
}
