import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "새벽 제동",
  description: "지금 자면 몇 시간 잘 수 있는지 보여 주는 수면 제동 장치",
};

export const viewport: Viewport = {
  themeColor: "#0b0d12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>
        <main className="screen">{children}</main>
      </body>
    </html>
  );
}
