import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * 서버(화면, Server Action)에서 쓰는 Supabase 연결.
 * 로그인한 사람의 쿠키를 그대로 실어 보내므로, DB에서는 RLS가 그 사람 기준으로 적용된다.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // 화면(Server Component)에서는 쿠키를 쓸 수 없다. proxy.ts가 세션을 새로 고치므로 무시해도 된다.
          }
        },
      },
    },
  );
}
