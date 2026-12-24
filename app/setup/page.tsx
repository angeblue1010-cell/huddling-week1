import type { Metadata } from "next";
import { headers } from "next/headers";
import { isIPhone } from "@/app/brake/target";
import { SetupScreen } from "./SetupScreen";

export const metadata: Metadata = { title: "저절로 뜨게 하기" };

/** 인스타·유튜브를 열 때 3초 화면이 뜨게 하는 설정 안내. 로그인 없이도 볼 수 있다 (docs/shortcuts.md) */
export default async function SetupPage() {
  const ua = (await headers()).get("user-agent") ?? "";
  if (!isIPhone(ua)) return <SetupScreen place="other" />;
  // 인스타·스레드·카카오톡 안에서 열린 창은 파일을 받지 못하고, 거기서 정한 목표도 사파리로 이어지지 않는다
  return <SetupScreen place={/Instagram|Barcelona|FBA[NV]|KAKAOTALK|NAVER|Line\//i.test(ua) ? "in-app" : "iphone"} />;
}
