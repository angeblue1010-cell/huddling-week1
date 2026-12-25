import { isIPhone } from "@/app/brake/target";

/** 아이폰 브라우저 / 아이폰의 다른 앱 안에서 열린 창 / 안드로이드 / 그 밖(컴퓨터) */
export type Place = "iphone" | "in-app" | "android" | "other";

/** 인스타·스레드·카카오톡 안에서 열린 창은 파일을 받거나 홈 화면에 추가하지 못하고, 거기서 정한 목표도 사파리로 이어지지 않는다 */
export function readPlace(userAgent: string | null): Place {
  if (!isIPhone(userAgent)) return /Android/i.test(userAgent ?? "") ? "android" : "other";
  return /Instagram|Barcelona|FBA[NV]|KAKAOTALK|NAVER|Line\//i.test(userAgent ?? "") ? "in-app" : "iphone";
}
