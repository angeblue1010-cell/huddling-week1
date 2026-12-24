"use client";

import { useEffect } from "react";

/** 아이콘이 여는 주소를 못 읽고 이 안내 화면을 그대로 저장했을 때: 홈 화면에서 열렸으면 3초 화면으로 바로 보낸다 */
export function StandaloneJump({ href }: { href: string }) {
  useEffect(() => {
    if ((navigator as Navigator & { standalone?: boolean }).standalone || window.matchMedia("(display-mode: standalone)").matches) {
      window.location.replace(href);
    }
  }, [href]);
  return null;
}
