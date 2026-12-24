import { NextResponse, type NextRequest } from "next/server";
import { AUTO_COOKIE, readVia } from "@/app/brake/target";
import { updateSession } from "@/lib/supabase/proxy";

const MONTH = 60 * 60 * 24 * 30;

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  // 홈 화면 아이콘의 창은 로그인을 쓰지 않는다. 여기서 새로 고치면 사파리에 남은 로그인이 풀릴 수 있다
  // 관리자 화면도 제 잠금을 따로 쓴다 (D26)
  if (pathname.startsWith("/open/") || pathname === "/admin") return NextResponse.next();
  const response = await updateSession(request);
  // 단축어가 띄운 3초 화면: 저절로 뜨는 사람이라고 적어 둔다. 쓸 때마다 늘리고, 한 달 안 쓰면 지워진다
  if (pathname === "/brake" && readVia(searchParams.get("via"))) {
    response.cookies.set(AUTO_COOKIE, "1", { path: "/", maxAge: MONTH, sameSite: "lax", secure: request.nextUrl.protocol === "https:", httpOnly: true });
  }
  return response;
}

export const config = {
  // 정적 파일과 이미지는 건너뛴다
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
