import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { getUserId } from "@/lib/auth";
import { readPlace } from "@/lib/place";
import { Landing } from "./Landing";
import { VisitPing } from "./visit/VisitPing";

const TITLE = "자랏 · 앱 열기 전, 딱 3초";
const DESCRIPTION = "잠 못 드는 20–30대를 위해. 인스타·유튜브를 열기 전에 딱 3초 멈춰서, 지금 자면 몇 시간 잘 수 있는지 보여 주는 앱.";

// 링크를 공유하면 보이는 제목·설명. 미리보기 이미지는 app/opengraph-image.png
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: "자랏", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// 브라우저 위쪽 띠도 첫 화면 민트와 잇는다
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#9eebeb" },
    { media: "(prefers-color-scheme: dark)", color: "#0f3d3f" },
  ],
};

/** 누구에게나 랜딩. 이미 목표를 정한 사람에게는 버튼이 카운트다운으로 데려간다 (decisions.md D19) */
export default async function Home() {
  const android = readPlace((await headers()).get("user-agent")) === "android";
  return (
    <>
      <VisitPing page="/" />
      <Landing started={(await getUserId()) !== null} android={android} />
    </>
  );
}
