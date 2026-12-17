import type { Metadata, Viewport } from "next";
import "./globals.css";

const PRETENDARD =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

const DESCRIPTION = "인스타·유튜브 열기 전, 딱 3초 멈춰 세워요. 지금 자면 몇 시간 잘 수 있는지 보여 주는 수면 제동 장치.";

export const metadata: Metadata = {
  metadataBase: new URL("https://saebyeok-brake.vercel.app"),
  title: { default: "자랏", template: "%s · 자랏" },
  description: DESCRIPTION,
  applicationName: "자랏",
  appleWebApp: { title: "자랏" },
  openGraph: { title: "자랏", description: DESCRIPTION, siteName: "자랏", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title: "자랏", description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>
        <link rel="stylesheet" href={PRETENDARD} precedence="default" />
        <main className="screen">{children}</main>
      </body>
    </html>
  );
}
