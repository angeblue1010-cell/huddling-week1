import type { Metadata } from "next";
import { headers } from "next/headers";
import { SetupScreen } from "./SetupScreen";

export const metadata: Metadata = { title: "3초 화면 켜기" };

/** 인스타·유튜브를 열 때 3초 화면이 뜨게 하는 설정 안내. 로그인 없이도 볼 수 있다 (docs/shortcuts.md) */
export default async function SetupPage() {
  const ua = (await headers()).get("user-agent") ?? "";
  return <SetupScreen iphone={/iPhone|iPad|iPod/.test(ua)} />;
}
