import type { Metadata } from "next";
import { VisitPing } from "@/app/visit/VisitPing";
import { TryScreen } from "./TryScreen";

export const metadata: Metadata = { title: "3초 화면 해 보기", robots: { index: false } };

/** 처음 온 사람의 튜토리얼: 읽는 설명 대신 3초 화면을 한 번 눌러 보고, 그다음 목표를 정한다. 저장하는 것은 들어온 채널뿐이다 (decisions.md D17, D22) */
export default function TryPage() {
  return (
    <>
      <VisitPing page="/try" />
      <TryScreen />
    </>
  );
}
