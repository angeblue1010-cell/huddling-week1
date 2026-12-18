import { Logo } from "@/lib/ui/Logo";

/** 링크 미리보기 이미지(app/opengraph-image.png)를 찍는 판. 로고와 한 줄만. 정사각형으로 잘려도 남게 가운데에 둔다 */
export function OgCard() {
  return (
    <div className="og">
      <Logo height={236} dot="#6edfe0" />
      <p className="og-line">앱 열기 전, 딱 3초.</p>
    </div>
  );
}
