import type { NextRequest } from "next/server";
import { AUTO_COOKIE, readVia } from "@/app/brake/target";
import { updateSession } from "@/lib/supabase/proxy";

const MONTH = 60 * 60 * 24 * 30;

export async function proxy(request: NextRequest) {
  const response = await updateSession(request);
  const { pathname, searchParams } = request.nextUrl;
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
