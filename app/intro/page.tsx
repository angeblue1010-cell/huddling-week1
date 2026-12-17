import type { Metadata, Viewport } from "next";
import { Landing } from "../Landing";

// 같은 랜딩을 다시 보는 주소라 검색·공유 주소는 / 로 모은다
export const metadata: Metadata = { title: "소개", alternates: { canonical: "/" } };

// 브라우저 위쪽 띠도 첫 화면 민트와 잇는다
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#9eebeb" },
    { media: "(prefers-color-scheme: dark)", color: "#0f3d3f" },
  ],
};

/** 랜딩을 언제든 다시 보는 주소. `/`는 처음 온 사람에게만 랜딩을 보여 주고, 목표를 정한 사람은 바로 카운트다운으로 보낸다 */
export default function Intro() {
  return <Landing />;
}
